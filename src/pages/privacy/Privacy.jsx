import { useEffect } from "react";
import { useLocation, Link } from "react-router-dom";
import { FormattedMessage, useIntl } from "react-intl";
import { Helmet } from "react-helmet-async";

import { Header, Main } from "../../components/page";

export const Privacy = () => {
  const location = useLocation();
  const intl = useIntl();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  return (
    <>
      <Helmet>
        <title>
          {`Old World Builder (by PexegoUva) | ${intl.formatMessage({
            id: "footer.privacy",
          })}`}
        </title>
        <link
          rel="canonical"
          href="https://pexegouva.github.io/old-world-builder-pexegouva/privacy"
        />
      </Helmet>

      <Header headline="Old World Builder" hasMainNavigation hasHomeButton />

      <Main compact>
        <h2 className="page-headline">
          <FormattedMessage id="footer.privacy" />
        </h2>
        <p>
          The "Old World Builder" is built as an Open Source app. This SERVICE
          is provided by at no cost and is intended for use as is.
        </p>
        <p>
          This page is used to inform visitors regarding my policies with the
          collection, use, and disclosure of Personal Information if anyone
          decided to use my Service.
        </p>
        <p>
          If you choose to use my Service, then you agree to the collection and
          use of information in relation to this policy. The Personal
          Information that I collect is used for providing and improving the
          Service. I will not use or share your information with anyone except
          as described in this Privacy Policy.
        </p>
        <h3>Information Collection and Use</h3>
        <p>This app does not collect or store personal data.</p>
        <p>
          The app can optionally connect to a third-party service that may
          collect information used to identify you.
        </p>
        <p>
          Link to the privacy policy of the optional third-party service used by
          the app:
        </p>
        <ul>
          <li>
            <a
              href="https://www.dropbox.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
            >
              Dropbox
            </a>{" "}
            (optional file storage and synchronization)
          </li>
        </ul>
        <br />
        <h3>Cookies</h3>
        <p>
          Cookies are files with a small amount of data that are commonly used
          as anonymous unique identifiers. These are sent to your browser from
          the websites that you visit and are stored on your device's internal
          memory.
        </p>
        <p>This Service does not use these “cookies”.</p>

        <h3>Links to Other Sites</h3>
        <p>
          This Service contains links to other sites. If you click on a
          third-party link, you will be directed to that site. Note that these
          external sites are not operated by me. Therefore, I strongly advise
          you to review the Privacy Policy of these websites. I have no control
          over and assume no responsibility for the content, privacy policies,
          or practices of any third-party sites or services.
        </p>
        <h3>Changes to This Privacy Policy</h3>
        <p>
          I may update our Privacy Policy from time to time. Thus, you are
          advised to review this page periodically for any changes. I will
          notify you of any changes by posting the new Privacy Policy on this
          page.
        </p>
        <p>This policy is effective as of 2026-03-01.</p>

        <h3>Contact Us</h3>
        <p>
          If you have any questions or suggestions about my Privacy Policy, do
          not hesitate to contact me through the{" "}
          <Link to="/help">Help page</Link>.
        </p>
      </Main>
    </>
  );
};
