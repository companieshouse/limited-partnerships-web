import { createApiClient, Resource } from "@companieshouse/api-sdk-node";
import ApiClient from "@companieshouse/api-sdk-node/dist/client";

import { API_URL, OAUTH2_CLIENT_ID, OAUTH2_CLIENT_SECRET, REFRESH_TOKEN_GRANT_TYPE } from "../../config/constants";
import { logger } from "../../utils";
import UIErrors from "../../domain/entities/UIErrors";
import RefreshTokenError from "../../domain/entities/RefreshTokenError";
import { Tokens } from "../../domain/types";

export const makeApiCallWithRetry = async <T>(
  tokens: Tokens,
  info: { service: string; method: string; args: any[] }
): Promise<T> => {
  logger.info(`Making a ${info.method} call on ${info.service} service`);

  const client = createApi(tokens.access_token);

  let response = await client[info.service][info.method](...info.args);

  if (response && response.httpStatusCode === 401) {
    logger.info(`Retrying ${info.method} call on ${info.service} service after unauthorised response`);

    const accessToken = await refreshToken(client, tokens.refresh_token);

    const refreshClient = createApi(accessToken);
    response = await refreshClient[info.service][info.method](...info.args);
  }

  logger.debug("Call successful.");

  return response;
};

const createApi = (access_token: string) => {
  return createApiClient(undefined, access_token, API_URL);
};

const refreshToken = async (client: ApiClient, refresh_token: string): Promise<string> => {
  const refreshTokenData = (await client.refreshToken.refresh(
    refresh_token,
    REFRESH_TOKEN_GRANT_TYPE,
    OAUTH2_CLIENT_ID,
    OAUTH2_CLIENT_SECRET
  )) as any;

  const accessToken = refreshTokenData?.resource?.access_token;

  if (!accessToken) {
    // Only log the status and OAuth error code - the response body may contain tokens
    const status = refreshTokenData?.httpStatusCode;
    const error = refreshTokenData?.resource?.error ?? refreshTokenData?.errors?.[0]?.error;
    const errorCode = typeof error === "string" ? error : "unknown";

    throw new RefreshTokenError(`Error on refresh token - status: ${status}, error: ${errorCode}`);
  }

  return accessToken;
};

export const checkForBadRequest = <T>(response: Resource<T>): UIErrors | null => {
  if (response.httpStatusCode === 400) {
    const uiErrors = new UIErrors();
    uiErrors.formatValidationErrorToUiErrors((response as Resource<any>)?.resource);

    return uiErrors;
  }

  return null;
};
