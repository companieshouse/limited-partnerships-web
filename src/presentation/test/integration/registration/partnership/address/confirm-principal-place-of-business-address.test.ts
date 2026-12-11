import request from "supertest";
import { NameEndingType, PartnershipType } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships";
import app from "../../../app";
import { appDevDependencies } from "../../../../../../config/dev-dependencies";
import { ApiErrors } from "../../../../../../domain/entities/UIErrors";
import { getUrl, setLocalesEnabled, testTranslations, toEscapedHtml } from "../../../../utils";

import {
  CONFIRM_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL,
  ENTER_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL
} from "../../../../../controller/addressLookUp/url/registration";
import { REVIEW_GENERAL_PARTNERS_URL, TERM_URL } from "../../../../../controller/registration/url";

import AddressPageType from "../../../../../controller/addressLookUp/PageType";
import LimitedPartnershipBuilder from "../../../../builder/LimitedPartnershipBuilder";
import GeneralPartnerBuilder from "../../../../builder/GeneralPartnerBuilder";
import { enTranslationText, cyTranslationText } from "../../../../../../test/utils/locales";
describe("Confirm Principal Place Of Business Address Page", () => {
  const URL = getUrl(CONFIRM_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL);
  const body = {
    pageType: AddressPageType.confirmPrincipalPlaceOfBusinessAddress,
    address: `{"postal_code": "ST6 3LJ","premises": "4","address_line_1": "DUNCALF STREET","address_line_2": "","locality": "STOKE-ON-TRENT","country": "England"}`
  };

  beforeEach(() => {
    setLocalesEnabled(false);
    appDevDependencies.cacheRepository.feedCache({
      [appDevDependencies.transactionGateway.transactionId]: {
        ["principal_place_of_business_address"]: {
          postal_code: "ST6 3LJ",
          premises: "4",
          address_line_1: "line 1",
          address_line_2: "line 2",
          locality: "stoke-on-trent",
          region: "region",
          country: "England"
        }
      }
    });

    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .build();

    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

    appDevDependencies.generalPartnerGateway.feedGeneralPartners([]);
  });

  describe("GET Confirm Principal Place Of Business Address Page", () => {
    it("should load the confirm principal place of business page with English text", async () => {
      setLocalesEnabled(true);

      const res = await request(app).get(URL + "?lang=en");

      expect(res.status).toBe(200);
      testTranslations(res.text, enTranslationText.address.confirm.principalPlaceOfBusinessAddress);
      expect(res.text).not.toContain("WELSH -");

      expect(res.text).toContain("4 Line 1");
      expect(res.text).toContain("Line 2");
      expect(res.text).toContain("Stoke-On-Trent");
      expect(res.text).toContain("Region");
      expect(res.text).toContain(enTranslationText.countries.england);
      expect(res.text).toContain("ST6 3LJ");
    });

    it("should load the confirm principal place of business page with Welsh text", async () => {
      setLocalesEnabled(true);

      const res = await request(app).get(URL + "?lang=cy");

      expect(res.status).toBe(200);
      testTranslations(res.text, cyTranslationText.address.confirm.principalPlaceOfBusinessAddress);
      expect(res.text).toContain(cyTranslationText.countries.england);
    });
  });

  describe("Welsh name ending on confirm principal place of business address", () => {
    const URL = getUrl(CONFIRM_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL);
    const address = {
      postal_code: "CF10 1AA",
      premises: "4",
      address_line_1: "High Street",
      address_line_2: "",
      locality: "Cardiff",
      country: "Wales"
    };

    beforeEach(() => {
      setLocalesEnabled(false);
      appDevDependencies.cacheRepository.feedCache(null);
    });

    it("should redirect to manual entry and show an error for a saved English address", async () => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .withNameEnding(NameEndingType.PC)
        .withRegisteredOfficeAddress(address)
        .build();
      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      const res = await request(app).get(URL);
      expect(res.status).toBe(302);
      expect(res.header.location).toBe(getUrl(ENTER_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL));

      const manualPage = await request(app).get(res.header.location);
      expect(manualPage.status).toBe(200);
      expect(manualPage.text).toContain(toEscapedHtml(
        enTranslationText.errorMessages.address.postcodeLookup.postcodeInvalidForNameEnding.principalPlaceOfBusiness
      ));
      expect(manualPage.text).toContain('href="#country"');
    });

    it("should allow a saved Welsh address", async () => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .withNameEnding(NameEndingType.PC)
        .withPrincipalPlaceOfBusinessAddress(address)
        .build();
      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      const res = await request(app).get(URL);
      expect(res.status).toBe(200);
    });

    it.each([
      ["Wales", "England", 200],
      ["England", "Wales", 302]
    ])("should validate the cached country %s instead of saved country %s", async (cachedCountry, savedCountry, status) => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .withNameEnding(NameEndingType.PC)
        .withPrincipalPlaceOfBusinessAddress({ ...address, country: savedCountry })
        .build();
      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);
      appDevDependencies.cacheRepository.feedCache({
        [appDevDependencies.transactionGateway.transactionId]: {
          principal_place_of_business_address: { ...address, country: cachedCountry }
        }
      });

      const res = await request(app).get(URL);
      expect(res.status).toBe(status);
      if (status === 302) {
        expect(res.header.location).toBe(getUrl(ENTER_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL));
      }
    });
  });

  describe("POST Confirm Principal Place Of Business Address Page", () => {
    const welshAddress = {
      postal_code: "CF10 1AA",
      premises: "4",
      address_line_1: "High Street",
      address_line_2: "",
      locality: "Cardiff",
      country: "Wales"
    };

    it("should redirect to manual entry for a submitted English address with a Welsh name ending", async () => {
      appDevDependencies.cacheRepository.feedCache(null);
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .withNameEnding(NameEndingType.PC)
        .withPrincipalPlaceOfBusinessAddress(welshAddress)
        .build();
      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      const res = await request(app).post(URL).send({
        pageType: AddressPageType.confirmPrincipalPlaceOfBusinessAddress,
        address: JSON.stringify({ ...welshAddress, country: "England" })
      });

      expect(res.status).toBe(302);
      expect(res.header.location).toBe(getUrl(ENTER_PRINCIPAL_PLACE_OF_BUSINESS_ADDRESS_URL));
    });

    it("should save a submitted Welsh address with a Welsh name ending", async () => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .withNameEnding(NameEndingType.PC)
        .build();
      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      const res = await request(app).post(URL).send({
        pageType: AddressPageType.confirmPrincipalPlaceOfBusinessAddress,
        address: JSON.stringify(welshAddress)
      });

      expect(res.status).toBe(302);
      expect(appDevDependencies.limitedPartnershipGateway.limitedPartnerships[0].data.principal_place_of_business_address?.country)
        .toBe("Wales");
    });

    it("should redirect to the next page - type is not PFLP or SPFLP", async () => {
      const res = await request(app).post(URL).send(body);

      const redirectUrl = getUrl(TERM_URL);
      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${redirectUrl}`);
    });

    it("should redirect to the next page if type is PFLP and there is no gp", async () => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .withPartnershipType(PartnershipType.PFLP)
        .build();

      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      appDevDependencies.generalPartnerGateway.feedGeneralPartners([]);

      const res = await request(app).post(URL).send(body);

      const redirectUrl = getUrl(TERM_URL);

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${redirectUrl}`);
    });

    it("should redirect to review general partners if type is PFLP and there is at least 1 gp", async () => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .withPartnershipType(PartnershipType.PFLP)
        .build();

      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      const generalPartner = new GeneralPartnerBuilder()
        .withId(appDevDependencies.generalPartnerGateway.generalPartnerId)
        .build();

      appDevDependencies.generalPartnerGateway.feedGeneralPartners([generalPartner]);

      const res = await request(app).post(URL).send(body);

      const redirectUrl = getUrl(REVIEW_GENERAL_PARTNERS_URL);

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${redirectUrl}`);
    });

    it("should redirect to review general partners if type is SPFLP and there is at least 1 gp", async () => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .withPartnershipType(PartnershipType.SPFLP)
        .build();

      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      const generalPartner = new GeneralPartnerBuilder()
        .withId(appDevDependencies.generalPartnerGateway.generalPartnerId)
        .build();

      appDevDependencies.generalPartnerGateway.feedGeneralPartners([generalPartner]);

      const res = await request(app).post(URL).send(body);

      const redirectUrl = getUrl(REVIEW_GENERAL_PARTNERS_URL);

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${redirectUrl}`);
    });

    it("should show error message if address is not provided", async () => {
      appDevDependencies.cacheRepository.feedCache({});

      const res = await request(app).post(URL).send({
        pageType: AddressPageType.confirmPrincipalPlaceOfBusinessAddress
      });

      expect(res.status).toBe(200);
      expect(res.text).toContain("You must provide an address");
    });

    it("should show validation error message if validation error occurs when saving address", async () => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .build();

      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      const apiErrors: ApiErrors = {
        errors: {
          "principalPlaceOfBusinessAddress.postalCode": "must not be null"
        }
      };

      appDevDependencies.limitedPartnershipGateway.feedErrors(apiErrors);

      const res = await request(app).post(URL).send(body);

      expect(res.status).toBe(200);
      expect(res.text).toContain("must not be null");
    });
  });
});
