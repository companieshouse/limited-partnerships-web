import { NextFunction, Request, Response } from "express";
import { CsrfError, InvalidAcspNumberError } from "@companieshouse/web-security-node";

import { addLangToUrl, checkUserSignedIn, getLoggedInUserEmail, logger } from "../utils";
import * as config from "../config/constants";
import { NOT_ELIGIBLE_URL } from "../presentation/controller/global/url";
import { PARTNERSHIP_TYPE_URL } from "../presentation/controller/registration/url";
import RefreshTokenError from "../domain/entities/RefreshTokenError";

const pageNotFound = (req: Request, res: Response) => {
  const headerData = getHeaderData(req);

  return res.status(404).render(config.NOT_FOUND_TEMPLATE, {
    templateName: config.NOT_FOUND_TEMPLATE,
    ...headerData
  });
};

/**
 * This handler catches any CSRF errors thrown within the application.
 * If it is not a CSRF, the error is passed to the next error handler.
 * If the user is no longer signed in (e.g. the session has expired), they are redirected to sign in.
 * Otherwise, it responds with a 403 forbidden status and renders the CSRF error.
 */
const csrfErrorHandler = (err: CsrfError | Error, req: Request, res: Response, next: NextFunction) => {
  // Handle non-CSRF Errors immediately
  if (!(err instanceof CsrfError)) {
    return next(err);
  }

  if (!checkUserSignedIn(req.session)) {
    logger.infoRequest(req, "CSRF error received for a user who is not signed in, redirecting to sign in page");
    return redirectToSignIn(req, res);
  }

  const headerData = getHeaderData(req);

  return res.status(403).render(config.ERROR_TEMPLATE, {
    templateName: config.ERROR_TEMPLATE,
    csrfErrors: true,
    ...headerData
  });
};

/**
 * This handler catches any Invalid ACSP errors thrown within the application.
 * If it is not a ACSP, the error is passed to the next error handler.
 * If it is a ACSP error, it responds with a 403 forbidden status and renders the ACSP error.
 */
const invalidAcspNumberErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  // Handle non-ACSP Errors immediately
  if (!(err instanceof InvalidAcspNumberError)) {
    return next(err);
  }

  logger.infoRequest(req, `Invalid ACSP error received - ${err.message}`);
  let URL = NOT_ELIGIBLE_URL;
  if (req.session?.data?.lang) {
    URL = addLangToUrl(NOT_ELIGIBLE_URL, req.session.data.lang);
  };

  return res.redirect(URL);
};

/**
 * This handler catches errors raised when the access token could not be refreshed,
 * which happens when the user's session has expired. The user is redirected to sign in.
 */
const refreshTokenErrorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
  if (!(err instanceof RefreshTokenError)) {
    return next(err);
  }

  logger.infoRequest(req, `Unable to refresh access token, redirecting to sign in page - ${err.message}`);

  return redirectToSignIn(req, res);
};

const redirectToSignIn = (req: Request, res: Response) => {
  const signInUrl = `/signin?return_to=${encodeURIComponent(getSafeReturnToUrl(req.originalUrl))}`;

  return res.redirect(addLangToUrl(signInUrl, getSignInLang(req, res)));
};

// Use the language resolved by the localisation middleware (query param, falling back to the session),
// but only when Welsh is enabled and the user has chosen a language
const getSignInLang = (req: Request, res: Response): string | undefined => {
  if (!res.locals?.languageEnabled) {
    return undefined;
  }

  const chosenLang = req.query.lang ?? req.session?.data?.lang;

  return chosenLang ? res.locals.lang : undefined;
};

// The sign in service redirects to return_to without validating it, so only allow
// same-site paths: a single leading "/" (not "//" or "/\", which browsers treat as another host)
const getSafeReturnToUrl = (url: string): string => {
  return /^\/(?![/\\])/.test(url) ? url : config.CHS_URL;
};

/**
 * This handler catches any other error thrown within the application.
 * Use this error handler by calling next(e) from within a controller
 * Always keep this as the last handler in the chain for it to work.
 */
const globalErrorHandler = (err: Error, req: Request, res: Response, _next: NextFunction) => {
  logger.errorRequest(req, `An error has occurred. Re-routing to the error screen - ${err.stack}`);

  const headerData = getHeaderData(req);

  res.status(500).render(config.ERROR_TEMPLATE, {
    templateName: config.ERROR_TEMPLATE,
    ...headerData
  });
};

const getHeaderData = (req: Request) => {
  const previous = req.get("Referrer") ?? PARTNERSHIP_TYPE_URL;
  const userEmail = getLoggedInUserEmail(req.session!);

  return {
    props: {
      previousUrl: previous
    },
    userEmail
  };
};

const errorHandler = [
  pageNotFound,
  csrfErrorHandler,
  invalidAcspNumberErrorHandler,
  refreshTokenErrorHandler,
  globalErrorHandler
];
export { errorHandler, invalidAcspNumberErrorHandler, pageNotFound, refreshTokenErrorHandler };
