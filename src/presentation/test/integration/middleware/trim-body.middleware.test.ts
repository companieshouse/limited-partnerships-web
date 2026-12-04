import request from "supertest";

import app from "../app";
import { appDevDependencies } from "../../../../config/dev-dependencies";
import { APPLICATION_CACHE_KEY } from "../../../../config/constants";
import {
  ADD_GENERAL_PARTNER_LEGAL_ENTITY_URL,
  ADD_GENERAL_PARTNER_PERSON_URL,
  ADD_LIMITED_PARTNER_LEGAL_ENTITY_URL,
  ADD_LIMITED_PARTNER_PERSON_URL,
  EMAIL_URL
} from "../../../controller/registration/url";
import { ENTER_REGISTERED_OFFICE_ADDRESS_URL } from "../../../controller/addressLookUp/url/registration";
import RegistrationPageType from "../../../controller/registration/PageType";
import AddressPageType from "../../../controller/addressLookUp/PageType";
import LimitedPartnershipBuilder from "../../builder/LimitedPartnershipBuilder";
import { getUrl } from "../../utils";

describe("trimBodyMiddleware tests", () => {
  beforeEach(() => {
    const limitedPartnership = new LimitedPartnershipBuilder()
      .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
      .build();
    appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);
    appDevDependencies.limitedPartnershipGateway.feedErrors();
  });

  it("should trim submitted values before they are sent to the API", async () => {
    const res = await request(app).post(getUrl(EMAIL_URL)).send({
      pageType: RegistrationPageType.email,
      email: "  test@example.com \t"
    });

    expect(res.status).toBe(302);
    expect(appDevDependencies.limitedPartnershipGateway.limitedPartnerships[0].data?.email).toEqual("test@example.com");
  });

  it("should trim all address fields before they are saved to the cache", async () => {
    appDevDependencies.cacheRepository.feedCache(null);

    const res = await request(app).post(getUrl(ENTER_REGISTERED_OFFICE_ADDRESS_URL)).send({
      pageType: AddressPageType.enterRegisteredOfficeAddress,
      premises: " 4 ",
      address_line_1: "  DUNCALF STREET ",
      address_line_2: " ",
      locality: "  STOKE-ON-TRENT  ",
      region: " STAFFORDSHIRE ",
      postal_code: "ST6 3LJ",
      country: "England"
    });

    expect(res.status).toBe(302);
    expect(
      appDevDependencies.cacheRepository.cache?.[APPLICATION_CACHE_KEY]?.[
        appDevDependencies.transactionGateway.transactionId
      ]?.registered_office_address
    ).toEqual({
      premises: "4",
      address_line_1: "DUNCALF STREET",
      address_line_2: "",
      locality: "STOKE-ON-TRENT",
      region: "STAFFORDSHIRE",
      postal_code: "ST6 3LJ",
      country: "England"
    });
  });

  it.each([
    {
      partnerType: "general",
      url: ADD_GENERAL_PARTNER_PERSON_URL,
      pageType: RegistrationPageType.addGeneralPartnerPerson,
      extraData: { not_disqualified_statement_checked: "true" },
      feedPartners: () => appDevDependencies.generalPartnerGateway.feedGeneralPartners([]),
      getPartners: () => appDevDependencies.generalPartnerGateway.generalPartners
    },
    {
      partnerType: "limited",
      url: ADD_LIMITED_PARTNER_PERSON_URL,
      pageType: RegistrationPageType.addLimitedPartnerPerson,
      extraData: {},
      feedPartners: () => appDevDependencies.limitedPartnerGateway.feedLimitedPartners([]),
      getPartners: () => appDevDependencies.limitedPartnerGateway.limitedPartners
    }
  ])(
    "should trim $partnerType partner person details before they are sent to the API",
    async ({ url, pageType, extraData, feedPartners, getPartners }) => {
      feedPartners();

      const res = await request(app)
        .post(getUrl(url))
        .send({
          pageType,
          forename: "  Joe ",
          surname: " Bloggs  ",
          previous_name: "true",
          former_names: "  Joe  Smith ",
          nationality1: " British ",
          "date_of_birth-day": " 01 ",
          "date_of_birth-month": " 11 ",
          "date_of_birth-year": " 1987 ",
          ...extraData
        });

      expect(res.status).toBe(302);
      expect(getPartners()).toHaveLength(1);
      expect(getPartners()[0].data).toEqual(
        expect.objectContaining({
          pageType,
          forename: "Joe",
          surname: "Bloggs",
          previous_name: "true",
          former_names: "Joe  Smith",
          nationality1: "British",
          "date_of_birth-day": "01",
          "date_of_birth-month": "11",
          "date_of_birth-year": "1987",
          date_of_birth: "1987-11-01",
          ...extraData
        })
      );
    }
  );

  it.each([
    {
      partnerType: "general",
      url: ADD_GENERAL_PARTNER_LEGAL_ENTITY_URL,
      pageType: RegistrationPageType.addGeneralPartnerLegalEntity,
      extraData: { not_disqualified_statement_checked: "true" },
      feedPartners: () => appDevDependencies.generalPartnerGateway.feedGeneralPartners([]),
      getPartners: () => appDevDependencies.generalPartnerGateway.generalPartners
    },
    {
      partnerType: "limited",
      url: ADD_LIMITED_PARTNER_LEGAL_ENTITY_URL,
      pageType: RegistrationPageType.addLimitedPartnerLegalEntity,
      extraData: {},
      feedPartners: () => appDevDependencies.limitedPartnerGateway.feedLimitedPartners([]),
      getPartners: () => appDevDependencies.limitedPartnerGateway.limitedPartners
    }
  ])(
    "should trim $partnerType partner legal entity details before they are sent to the API",
    async ({ url, pageType, extraData, feedPartners, getPartners }) => {
      feedPartners();

      const res = await request(app)
        .post(getUrl(url))
        .send({
          pageType,
          legal_entity_name: "  My Company  ltd ",
          legal_form: " Limited Company  ",
          governing_law: "  Act of law ",
          legal_entity_register_name: " US Register ",
          legal_entity_registration_location: " United States ",
          entered_on_register: "true",
          registered_company_number: "  12345678 ",
          ...extraData
        });

      expect(res.status).toBe(302);
      expect(getPartners()).toHaveLength(1);
      expect(getPartners()[0].data).toEqual(
        expect.objectContaining({
          pageType,
          legal_entity_name: "My Company  ltd",
          legal_form: "Limited Company",
          governing_law: "Act of law",
          legal_entity_register_name: "US Register",
          legal_entity_registration_location: "United States",
          entered_on_register: "true",
          registered_company_number: "12345678",
          ...extraData
        })
      );
    }
  );
});
