import request from "supertest";
import { createApiClient } from "@companieshouse/api-sdk-node";
import { RefreshTokenService } from "@companieshouse/api-sdk-node/dist/services/refresh-token";
import { NameEndingType } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships";
import CacheRepository from "../../../../../infrastructure/repository/CacheRepository";

import appRealDependencies from "../../../../../app";
import { appDevDependencies } from "../../../../../config/dev-dependencies";
import { EMAIL_URL, NAME_URL, WHERE_IS_THE_JURISDICTION_URL } from "../../../../controller/registration/url";
import RegistrationPageType from "../../../../controller/registration/PageType";

import sdkMock from "../../mock/sdkMock";
import { getUrl } from "../../../utils";
import { CONFIRM_REGISTERED_OFFICE_ADDRESS_URL } from "../../../../controller/addressLookUp/url/registration";
import { Ids } from "../../../../../domain/types";
import { enTranslationText } from "../../../../../test/utils/locales";
jest.mock("@companieshouse/api-sdk-node");

const mockCreateApiClient = createApiClient as jest.Mock;
mockCreateApiClient.mockReturnValue(sdkMock);

jest.mock("../../../../../infrastructure/repository/CacheRepository");
const mockSession = CacheRepository as jest.Mock;
mockSession.mockReturnValue({
  getData: jest.fn().mockImplementation(() => ({
    limited_partnership: { "registration_partnership-type": "LP" }
  }))
});

describe("Gateway Update - Refresh Token", () => {
  const URL = getUrl(EMAIL_URL);

  beforeEach(() => {
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([]);
    appDevDependencies.limitedPartnershipGateway.feedErrors();

    mockCreateApiClient.mockReturnValue(sdkMock);
  });

  describe("Create transaction and the first submission", () => {
    it("should create a transaction and the first submission", async () => {
      const res = await request(appRealDependencies).post(NAME_URL).send({
        pageType: RegistrationPageType.partnershipName,
        partnership_name: "Test Limited Partnership",
        name_ending: NameEndingType.LIMITED_PARTNERSHIP,
        partnership_type: "LP"
      });

      const REDIRECT_URL = getUrl(EMAIL_URL);

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${REDIRECT_URL}`);
    });
  });

  describe("Update submission", () => {
    it("should update the submission", async () => {
      const res = await request(appRealDependencies).post(NAME_URL).send({
        pageType: RegistrationPageType.email,
        email: "test@email.com"
      });

      const REDIRECT_URL = getUrl(WHERE_IS_THE_JURISDICTION_URL);

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${REDIRECT_URL}`);
    });

    describe("401", () => {
      it("should redirect to sign in after failing to refresh the token", async () => {
        mockCreateApiClient.mockReturnValue({
          ...sdkMock,
          limitedPartnershipsService: {
            ...sdkMock.limitedPartnershipsService,
            patchLimitedPartnership: () => ({
              httpStatusCode: 401,
              resource: {}
            })
          },
          refreshToken: {
            ...RefreshTokenService.prototype,
            refresh: () => {}
          }
        });

        const res = await request(appRealDependencies).post(URL).send({
          pageType: RegistrationPageType.email,
          email: "test@email.com"
        });

        expect(res.status).toBe(302);
        expect(res.header.location).toEqual(`/signin?return_to=${encodeURIComponent(URL)}`);
      });

      it("should update the submission after refreshing the token", async () => {
        let patchLimitedPartnership = {
          httpStatusCode: 401,
          resource: {}
        };

        const refreshToken = jest.fn().mockImplementation(() => {
          patchLimitedPartnership = {
            httpStatusCode: 200,
            resource: {}
          };

          return {
            resource: { access_token: "access_token" }
          };
        });

        mockCreateApiClient.mockReturnValue({
          ...sdkMock,
          limitedPartnershipsService: {
            ...sdkMock.limitedPartnershipsService,
            patchLimitedPartnership: () => patchLimitedPartnership
          },
          refreshToken: {
            ...sdkMock.refreshToken,
            refresh: refreshToken
          }
        });

        const res = await request(appRealDependencies).post(URL).send({
          pageType: RegistrationPageType.email,
          email: "test@email.com"
        });

        expect(refreshToken).toHaveBeenCalled();

        const REDIRECT_URL = getUrl(CONFIRM_REGISTERED_OFFICE_ADDRESS_URL);

        expect(res.status).toBe(302);
        expect(res.text).toContain(`Redirecting to ${REDIRECT_URL}`);
      });
    });

    describe("400", () => {
      it("should return validation errors - name page", async () => {
        mockCreateApiClient.mockReturnValue({
          ...sdkMock,
          limitedPartnershipsService: {
            ...sdkMock.limitedPartnershipsService,
            postLimitedPartnership: () => ({
              httpStatusCode: 400,
              resource: {
                errors: {
                  "data.partnershipName": "partnership_name must be less than 160"
                }
              }
            })
          }
        });

        const res = await request(appRealDependencies).post(NAME_URL).send({
          pageType: RegistrationPageType.partnershipName,
          partnership_name: "partnership name",
          name_ending: NameEndingType.LIMITED_PARTNERSHIP
        });

        expect(res.status).toBe(200);
        expect(res.text).toContain("partnership_name must be less than 160");
      });

      it("should return validation errors - email page", async () => {
        mockCreateApiClient.mockReturnValue({
          ...sdkMock,
          limitedPartnershipsService: {
            ...sdkMock.limitedPartnershipsService,
            patchLimitedPartnership: () => ({
              httpStatusCode: 400,
              resource: {
                errors: {
                  "data.email": "must be a well-formed email address"
                }
              }
            })
          }
        });

        const res = await request(appRealDependencies).post(URL).send({
          pageType: RegistrationPageType.email,
          email: "test@email.com"
        });

        expect(res.status).toBe(200);
        expect(res.text).toContain("must be a well-formed email address");
      });
    });
  });

  describe("Get Limited Parnership", () => {
    it("should load the name page with data from api", async () => {
      const res = await request(appRealDependencies).get(URL);

      expect(res.status).toBe(200);
      expect(res.text).toContain(enTranslationText.partnership.emailPage.title);
    });

    it("should load error page if submissionId is incorrect", async () => {
      mockCreateApiClient.mockReturnValue({
        ...sdkMock,
        limitedPartnershipsService: {
          ...sdkMock.limitedPartnershipsService,
          getLimitedPartnership: () => ({
            httpStatusCode: 404,
            errors: ["Not Found"]
          })
        }
      });
      const ids = {
        transactionId: appDevDependencies.transactionGateway.transactionId,
        submissionId: "wrong-id"
      } as Ids;

      const url = appDevDependencies.limitedPartnershipRegistrationController.insertIdsInUrl(EMAIL_URL, ids);

      const res = await request(appRealDependencies).get(url);

      expect(res.status).toBe(500);
      expect(res.text).toContain(enTranslationText.errorPage.title);
    });
  });
});
