import request from "supertest";
import { CsrfError } from "@companieshouse/web-security-node";
import { NextFunction, Request, Response } from "express";

import app from "../app";
import { HEALTHCHECK_URL } from "../../../controller/global/url";
import { EMAIL_URL } from "../../../controller/registration/url";
import { enTranslationText } from "../../../../test/utils/locales";
import { checkUserSignedIn } from "../../../../utils/session";
import { getUrl, setLocalesEnabled } from "../../utils";

// Rejects form submissions, as happens when the session (and its CSRF token) has expired
jest.mock("@companieshouse/web-security-node", () => {
  const actual = jest.requireActual("@companieshouse/web-security-node");
  return {
    ...actual,
    CsrfProtectionMiddleware: () => (req: Request, _res: Response, next: NextFunction) =>
      req.method === "POST" ? next(new actual.CsrfError("CSRF token mismatch")) : next(),
    authMiddleware: () => jest.fn(() => (_req: Request, _res: Response, next: NextFunction) => next()),
    acspManageUsersAuthMiddleware: jest.fn(() => jest.fn((_req: Request, _res: Response, next: NextFunction) => next()))
  };
});

jest.mock("../../../../utils/session", () => ({
  ...jest.requireActual("../../../../utils/session"),
  getLoggedInUserEmail: jest.fn(() => "test@email.com"),
  checkUserSignedIn: jest.fn()
}));

const mockCheckUserSignedIn = checkUserSignedIn as jest.Mock;

jest.mock("../../../controller/global/Controller", () => {
  return function () {
    return {
      getPageRouting: function () {
        return (_req: Request, _res: Response, next: NextFunction) => {
          return next();
        };
      },
      getSignOut: jest.fn().mockImplementation(() => {
        return (_req: Request, _res: Response, next: NextFunction) => {
          return next();
        };
      }),
      signOutChoice: jest.fn().mockImplementation(() => {
        return (_req: Request, _res: Response, next: NextFunction) => {
          return next();
        };
      }),
      getHealthcheck: function () {
        return (_req: Request, res: Response, next: NextFunction) => {
          res.locals.i18n = enTranslationText;
          next(new CsrfError("CSRF token mismatch"));
        };
      },
      getPaymentDecision: jest.fn().mockImplementation(() => {
        return (_req: Request, _res: Response, next: NextFunction) => {
          return next();
        };
      }),
      getConfirmationPage: jest.fn().mockImplementation(() => {
        return (_req: Request, _res: Response, next: NextFunction) => {
          return next();
        };
      }),
      getConfirmationPagePostTransition: jest.fn().mockImplementation(() => {
        return (_req: Request, _res: Response, next: NextFunction) => {
          return next();
        };
      }),
      resumeRegistrationOrTransitionJourney: jest.fn().mockImplementation(() => {
        return (_req: Request, _res: Response, next: NextFunction) => {
          return next();
        };
      }),
      resumePostTransitionJourney: jest.fn().mockImplementation(() => {
        return (_req: Request, _res: Response, next: NextFunction) => {
          return next();
        };
      })
    };
  };
});

describe("Error csrf", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setLocalesEnabled(false);
  });

  it("Should render the CSRF error page when the user is signed in", async () => {
    mockCheckUserSignedIn.mockReturnValue(true);

    const response = await request(app).get(HEALTHCHECK_URL);

    expect(response.status).toEqual(403);
    expect(response.text).toContain("Sorry, something went wrong");
    expect(response.text).toContain(
      "We have not been able to save the information you submitted on the previous screen."
    );
    expect(response.text).toContain(enTranslationText.links.back);
    expect(response.text).toContain(enTranslationText.links.signOut);
  });

  it("Should redirect to sign in when the user is not signed in", async () => {
    mockCheckUserSignedIn.mockReturnValue(false);

    const response = await request(app).get(HEALTHCHECK_URL);

    expect(response.status).toEqual(302);
    expect(response.header.location).toEqual(`/signin?return_to=${encodeURIComponent(HEALTHCHECK_URL)}`);
  });

  it("Should keep the query string in the return_to URL when redirecting to sign in", async () => {
    mockCheckUserSignedIn.mockReturnValue(false);

    const url = `${HEALTHCHECK_URL}?lang=cy&foo=bar`;
    const response = await request(app).get(url);

    expect(response.status).toEqual(302);

    const location = new URL(response.header.location, "http://localhost");
    expect(location.pathname).toEqual("/signin");
    expect(location.searchParams.get("return_to")).toEqual(url);
    // make sure foo isn't part of the sign in url
    expect(location.searchParams.get("foo")).toBeNull();
  });

  it("Should redirect to sign in when a journey page is submitted after the session has expired", async () => {
    const { checkUserSignedIn: actualCheckUserSignedIn } = jest.requireActual("../../../../utils/session");
    mockCheckUserSignedIn.mockImplementation(actualCheckUserSignedIn);

    const url = getUrl(EMAIL_URL);
    const response = await request(app).post(url).send({ email: "test@email.com" });

    expect(response.status).toEqual(302);
    expect(response.header.location).toEqual(`/signin?return_to=${encodeURIComponent(url)}`);
  });

  it("Should redirect to the Welsh sign in page when a Welsh journey page is submitted after the session has expired", async () => {
    setLocalesEnabled(true);
    const { checkUserSignedIn: actualCheckUserSignedIn } = jest.requireActual("../../../../utils/session");
    mockCheckUserSignedIn.mockImplementation(actualCheckUserSignedIn);

    const url = `${getUrl(EMAIL_URL)}?lang=cy`;
    const response = await request(app).post(url).send({ email: "test@email.com" });

    expect(response.status).toEqual(302);

    const location = new URL(response.header.location, "http://localhost");
    expect(location.pathname).toEqual("/signin");
    expect(location.searchParams.get("lang")).toEqual("cy");
    expect(location.searchParams.get("return_to")).toEqual(url);
  });

  it("Should not add a lang to the sign in page when Welsh is disabled", async () => {
    const { checkUserSignedIn: actualCheckUserSignedIn } = jest.requireActual("../../../../utils/session");
    mockCheckUserSignedIn.mockImplementation(actualCheckUserSignedIn);

    const url = `${getUrl(EMAIL_URL)}?lang=cy`;
    const response = await request(app).post(url).send({ email: "test@email.com" });

    expect(response.status).toEqual(302);
    expect(response.header.location).toEqual(`/signin?return_to=${encodeURIComponent(url)}`);
  });

  it("Should render the CSRF error page when a journey page is submitted by a signed in user", async () => {
    mockCheckUserSignedIn.mockReturnValue(true);

    const response = await request(app).post(getUrl(EMAIL_URL)).send({ email: "test@email.com" });

    expect(response.status).toEqual(403);
    expect(response.text).toContain(
      "We have not been able to save the information you submitted on the previous screen."
    );
  });
});
