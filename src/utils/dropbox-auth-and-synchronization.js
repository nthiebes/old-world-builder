import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Dropbox, DropboxAuth } from "dropbox";

import { updateLogin } from "../state/login";
import { setSettings, updateSetting } from "../state/settings";
import { setLists } from "../state/lists";
import { getSyncFile, getDataFile } from "./file";
import { saveLocalLists } from "./list";
import { parseQueryString } from "../utils/query-string";
import { getSyncDecision } from "./sync-state";

const clientId = import.meta.env.VITE_DROPBOX_CLIENT_ID;
const dbxAuth = new DropboxAuth({
  clientId,
});
let dbx = null;
let isSyncing = false;
const DATA_FILE_PATH = "/owb-data.json";
const SYNC_FILE_PATH = "/owb-sync.txt";

const readSettings = () =>
  JSON.parse(localStorage.getItem("owb.settings")) || {};
const saveSettings = (settings) =>
  localStorage.setItem("owb.settings", JSON.stringify(settings));

const uploadSyncFile = (sync) => {
  return new Promise((resolve, reject) => {
    const { file } = getSyncFile(sync);

    dbx
      .filesUpload({
        path: SYNC_FILE_PATH,
        contents: file,
        mode: { ".tag": "overwrite" },
      })
      .then(() => resolve())
      .catch((err) => reject(err));
  });
};
const uploadDataFile = (data) => {
  return new Promise((resolve, reject) => {
    const { file } = getDataFile(data);

    dbx
      .filesUpload({
        path: DATA_FILE_PATH,
        contents: file,
        mode: { ".tag": "overwrite" },
      })
      .then(() => resolve())
      .catch((err) => reject(err));
  });
};

// Parses the url and gets the access token if it is in the urls hash
const getCodeFromUrl = () => {
  return parseQueryString(window.location.search).code;
};

// If the user was just redirected from authenticating, the urls hash will contain the access token
const hasRedirectedFromAuth = () => {
  return !!getCodeFromUrl();
};

export const getDropboxRedirectUri = (origin, basePath) =>
  `${origin}${basePath}`;

const getRedirectUri = () =>
  getDropboxRedirectUri(window.location.origin, import.meta.env.BASE_URL);

export const useDropboxAuthentication = () => {
  const accessToken = localStorage.getItem("owb.accessToken");
  const refreshToken = localStorage.getItem("owb.refreshToken");
  const dispatch = useDispatch();

  useEffect(() => {
    if (refreshToken && accessToken) {
      dbxAuth.setAccessToken(accessToken);
      dbxAuth.setRefreshToken(refreshToken);
      dbx = new Dropbox({
        auth: dbxAuth,
      });

      dispatch(
        updateLogin({ loggedIn: true, loginLoading: false, loginError: false }),
      );
      syncLists({ dispatch });
    } else if (hasRedirectedFromAuth()) {
      const code = getCodeFromUrl();

      dbxAuth.setCodeVerifier(window.sessionStorage.getItem("codeVerifier"));
      dbxAuth
        .getAccessTokenFromCode(getRedirectUri(), code)
        .then((response) => {
          dbxAuth.setAccessToken(response.result.access_token);
          dbxAuth.setRefreshToken(response.result.refresh_token);
          localStorage.setItem("owb.accessToken", response.result.access_token);
          localStorage.setItem(
            "owb.refreshToken",
            response.result.refresh_token,
          );
          dbx = new Dropbox({
            auth: dbxAuth,
          });

          dispatch(
            updateLogin({
              loggedIn: true,
              loginLoading: false,
              loginError: false,
            }),
          );

          syncLists({
            dispatch,
          });
        })
        .catch(() => {
          dispatch(updateLogin({ loginError: true, loginLoading: false }));
        });
    } else {
      dbx = null;
      dispatch(updateLogin({ loginLoading: false }));
    }
  }, [accessToken, refreshToken, dispatch]);
};

export const login = ({ dispatch }) => {
  dbxAuth
    .getAuthenticationUrl(
      getRedirectUri(),
      null,
      "code",
      "offline",
      null,
      "none",
      true,
    )
    .then((authUrl) => {
      window.sessionStorage.clear();
      window.sessionStorage.setItem("codeVerifier", dbxAuth.codeVerifier);
      window.location.href = authUrl;
    })
    .catch(() => {
      dispatch(updateLogin({ loginError: true, loginLoading: false }));
    });
};

export const uploadLocalDataToDropbox = ({ dispatch, settings }) => {
  const localLists = JSON.parse(localStorage.getItem("owb.lists")) || [];
  const currentSettings = { ...readSettings(), ...(settings || {}) };
  const revision = new Date().toISOString();
  const newSettings = {
    ...currentSettings,
    lastChanged: revision,
    lastSynced: revision,
    syncRevision: revision,
  };

  isSyncing = true;
  dispatch(
    updateLogin({ isSyncing: true, syncConflict: false, syncError: false }),
  );

  uploadDataFile({
    lists: localLists,
    settings: newSettings,
  })
    .then(() => uploadSyncFile(revision))
    .then(() => {
      dispatch(
        updateSetting({
          lastChanged: newSettings.lastChanged,
          lastSynced: newSettings.lastSynced,
          syncRevision: newSettings.syncRevision,
        }),
      );
      saveSettings(newSettings);
      dispatch(
        updateLogin({
          isSyncing: false,
          syncConflict: false,
          syncError: false,
        }),
      );
      isSyncing = false;
    })
    .catch(() => {
      dispatch(
        updateLogin({ isSyncing: false, syncConflict: false, syncError: true }),
      );
      isSyncing = false;
    });
};

export const downloadRemoteDataFromDropbox = ({ dispatch }) => {
  isSyncing = true;
  dispatch(
    updateLogin({ isSyncing: true, syncConflict: false, syncError: false }),
  );

  dbx
    .filesDownload({ path: DATA_FILE_PATH })
    .then(function (response) {
      const reader = new FileReader();

      reader.onload = (event) => {
        try {
          const downloadedDataFile = JSON.parse(event.target.result);
          const remoteRevision =
            downloadedDataFile.settings?.syncRevision ??
            downloadedDataFile.settings?.lastChanged ??
            new Date().toISOString();
          const syncedAt = new Date().toISOString();
          const newSettings = {
            ...(downloadedDataFile.settings || {}),
            lastChanged: syncedAt,
            lastSynced: syncedAt,
            syncRevision: remoteRevision,
          };

          // Update local lists
          dispatch(setLists(downloadedDataFile.lists));
          dispatch(setSettings(newSettings));
          dispatch(
            updateLogin({
              isSyncing: false,
              syncConflict: false,
              syncError: false,
            }),
          );
          isSyncing = false;
          saveLocalLists(downloadedDataFile.lists);
          saveSettings(newSettings);
        } catch {
          dispatch(
            updateLogin({
              isSyncing: false,
              syncConflict: false,
              syncError: true,
            }),
          );
          isSyncing = false;
        }
      };
      reader.onerror = () => {
        dispatch(
          updateLogin({
            isSyncing: false,
            syncConflict: false,
            syncError: true,
          }),
        );
        isSyncing = false;
      };
      reader.readAsText(response.result.fileBlob, "UTF-8");
    })
    .catch(() => {
      dispatch(
        updateLogin({ isSyncing: false, syncConflict: false, syncError: true }),
      );
      isSyncing = false;
    });
};

export const syncLists = ({ dispatch }) => {
  const settings = readSettings();

  if (
    isSyncing ||
    !dbx ||
    !localStorage.getItem("owb.accessToken") ||
    !localStorage.getItem("owb.refreshToken")
  ) {
    return;
  }

  dispatch(updateLogin({ isSyncing: true, syncError: false }));
  isSyncing = true;

  dbx
    .filesListFolder({ path: "" })
    .then(function (response) {
      const entries = response?.result?.entries || [];

      if (!response) {
        dispatch(updateLogin({ isSyncing: false, syncError: true }));
        isSyncing = false;
        return;
      }

      const syncFiles = entries.filter(({ name }) => name === "owb-sync.txt");
      const dataFiles = entries.filter(({ name }) => name === "owb-data.json");

      // Upload new files if none exist remotely
      if (syncFiles.length === 0 || dataFiles.length === 0) {
        uploadLocalDataToDropbox({ dispatch, settings });
        return;
      }

      // Compare remote and local revisions
      dbx
        .filesDownload({ path: SYNC_FILE_PATH })
        .then(function (response) {
          const reader = new FileReader();

          reader.onload = (event) => {
            const remoteRevision = String(event.target.result).trim();
            const decision = getSyncDecision({ settings, remoteRevision });

            if (decision === "conflict") {
              dispatch(updateLogin({ syncConflict: true, isSyncing: false }));
              isSyncing = false;
              return;
            }

            if (decision === "upload") {
              uploadLocalDataToDropbox({ dispatch, settings });
              return;
            }

            if (decision === "download") {
              downloadRemoteDataFromDropbox({ dispatch });
              return;
            }

            if (settings.syncRevision !== remoteRevision) {
              const newSettings = { ...settings, syncRevision: remoteRevision };
              dispatch(updateSetting({ syncRevision: remoteRevision }));
              saveSettings(newSettings);
            }

            dispatch(updateLogin({ isSyncing: false, syncError: false }));
            isSyncing = false;
          };
          reader.onerror = () => {
            dispatch(updateLogin({ isSyncing: false, syncError: true }));
            isSyncing = false;
          };
          reader.readAsText(response.result.fileBlob, "UTF-8");
        })
        .catch(() => {
          dispatch(updateLogin({ isSyncing: false, syncError: true }));
          isSyncing = false;
        });
    })
    .catch((error) => {
      const isAuthError = error?.status === 400 || error?.status === 401;

      if (isAuthError) {
        dbx = null;
        localStorage.removeItem("owb.accessToken");
        localStorage.removeItem("owb.refreshToken");
        dispatch(
          updateLogin({
            isSyncing: false,
            loggedIn: false,
            loginLoading: false,
          }),
        );
        isSyncing = false;
        window.location.href = getRedirectUri();
      } else {
        dispatch(updateLogin({ isSyncing: false, syncError: true }));
        isSyncing = false;
      }
    });
};
