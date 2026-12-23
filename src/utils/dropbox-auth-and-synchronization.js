import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Dropbox, DropboxAuth } from "dropbox";

import { updateLogin } from "../state/login";
import { setSettings, updateSetting } from "../state/settings";
import { setLists } from "../state/lists";
import { getSyncFile, getDataFile } from "./file";
import { saveLocalLists } from "./list";
import { getSyncAction } from "./sync-action";
import store from "../store";
import { parseQueryString } from "../utils/query-string";

const clientId = "7l38e9ahse786da";
const dbxAuth = new DropboxAuth({
  clientId,
});
let dbx = null;
let isSyncing = false;
const DATA_FILE_PATH = "/owb-data.json";
const SYNC_FILE_PATH = "/owb-sync.txt";
const uploadSyncFile = (sync) => {
  return new Promise((resolve, reject) => {
    const { file } = getSyncFile(sync);

    dbx
      .filesUpload({
        path: "/owb-sync.txt",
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
        path: "/owb-data.json",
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
    } else if (hasRedirectedFromAuth()) {
      const code = getCodeFromUrl();

      dbxAuth.setCodeVerifier(window.sessionStorage.getItem("codeVerifier"));
      dbxAuth
        .getAccessTokenFromCode(
          import.meta.env.NODE_ENV === "development"
            ? "http://localhost:5173/"
            : "https://old-world-builder.com/",
          code,
        )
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
      dispatch(updateLogin({ loginLoading: false }));
    }
  }, [accessToken, refreshToken, dispatch]);
};

export const login = ({ dispatch }) => {
  dbxAuth
    .getAuthenticationUrl(
      process.env.NODE_ENV === "development"
        ? "http://localhost:5173/"
        : "https://old-world-builder.com/",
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

const getLocalSettings = () =>
  JSON.parse(localStorage.getItem("owb.settings")) || {};

const getLocalLists = () => JSON.parse(localStorage.getItem("owb.lists")) || [];

const saveSettings = (settings) =>
  localStorage.setItem("owb.settings", JSON.stringify(settings));

const downloadFile = (path) =>
  dbx.filesDownload({ path }).then(
    (response) =>
      new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = (event) => resolve(event.target.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(response.result.fileBlob, "UTF-8");
      }),
  );

const startSync = ({ dispatch }) => {
  isSyncing = true;
  dispatch(updateLogin({ isSyncing: true, syncError: false }));
};

const endSync = ({ dispatch, ...login }) => {
  isSyncing = false;
  dispatch(updateLogin({ isSyncing: false, syncConflict: false, ...login }));
};

export const uploadLocalDataToDropbox = ({ dispatch }) => {
  const settings = getLocalSettings();
  const uploadedAt = new Date().toISOString();

  startSync({ dispatch });

  // The sync file tells other devices that there is new data, so it must only
  // be written after the data has arrived.
  return uploadDataFile({
    lists: getLocalLists(),
    settings: { ...settings, lastChanged: uploadedAt, lastSynced: uploadedAt },
  })
    .then(() => uploadSyncFile(uploadedAt))
    .then(() => {
      const currentSettings = getLocalSettings();
      const changedDuringUpload =
        currentSettings.lastChanged !== settings.lastChanged;
      const syncSettings = {
        // Keep changes made during the upload marked for the next sync
        lastChanged: changedDuringUpload
          ? currentSettings.lastChanged
          : uploadedAt,
        lastSynced: uploadedAt,
      };

      saveSettings({ ...currentSettings, ...syncSettings });
      dispatch(updateSetting(syncSettings));
      endSync({ dispatch });
    })
    .catch(() => endSync({ dispatch, syncError: true }));
};

export const downloadRemoteDataFromDropbox = ({ dispatch }) => {
  const { lastChanged } = getLocalSettings();

  startSync({ dispatch });

  return downloadFile(DATA_FILE_PATH)
    .then((content) => {
      const { lists, settings } = JSON.parse(content);
      const newSettings = { ...settings, lastSynced: settings.lastChanged };

      // Don't overwrite changes made during the download
      if (getLocalSettings().lastChanged !== lastChanged) {
        endSync({ dispatch, syncConflict: true });
        return;
      }

      // Without the lists, the settings would report outdated lists as synced
      if (!saveLocalLists(lists)) {
        endSync({ dispatch, syncError: true });
        return;
      }

      saveSettings(newSettings);
      dispatch(setLists(lists));
      dispatch(setSettings(newSettings));
      endSync({ dispatch });
    })
    .catch(() => endSync({ dispatch, syncError: true }));
};

const syncWithRemoteFiles = ({ dispatch }) =>
  downloadFile(SYNC_FILE_PATH)
    .then((remoteLastChanged) => {
      const settings = getLocalSettings();
      const action = getSyncAction({
        lastChanged: settings.lastChanged,
        lastSynced: settings.lastSynced,
        remoteLastChanged,
        hasLocalLists: getLocalLists().length > 0,
      });

      switch (action) {
        case "conflict":
          endSync({ dispatch, syncConflict: true });
          break;
        case "upload":
          return uploadLocalDataToDropbox({ dispatch });
        case "download":
          return downloadRemoteDataFromDropbox({ dispatch });
        default:
          if (settings.lastSynced !== settings.lastChanged) {
            saveSettings({ ...settings, lastSynced: settings.lastChanged });
            dispatch(updateSetting({ lastSynced: settings.lastChanged }));
          }
          endSync({ dispatch });
      }
    })
    .catch(() => endSync({ dispatch, syncError: true }));

export const syncLists = ({ dispatch }) => {
  // An open conflict has to be resolved by the user first
  if (isSyncing || !dbx || store.getState().login.syncConflict) {
    return;
  }

  startSync({ dispatch });

  dbx
    .filesListFolder({ path: "" })
    .then((response) => {
      const fileNames = response.result.entries.map(({ name }) => `/${name}`);

      // Upload new files if none exist remotely
      if (
        !fileNames.includes(SYNC_FILE_PATH) ||
        !fileNames.includes(DATA_FILE_PATH)
      ) {
        return uploadLocalDataToDropbox({ dispatch });
      }

      return syncWithRemoteFiles({ dispatch });
    })
    .catch(() => {
      dispatch(
        updateLogin({ isSyncing: false, loggedIn: false, loginLoading: false }),
      );
      isSyncing = false;
      window.location.href =
        process.env.NODE_ENV === "development"
          ? "http://localhost:5173/"
          : "https://old-world-builder.com/";
      localStorage.setItem("owb.accessToken", "");
      localStorage.setItem("owb.refreshToken", "");
    });
};
