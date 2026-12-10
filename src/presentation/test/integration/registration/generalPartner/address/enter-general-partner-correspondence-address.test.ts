import request from "supertest";
import { NameEndingType } from "@companieshouse/api-sdk-node/dist/services/limited-partnerships/types";

import app from "../../../app";
import { appDevDependencies } from "../../../../../../config/dev-dependencies";
import { getUrl, setLocalesEnabled, testCountryDropdown, testTranslations } from "../../../../utils";
import * as config from "../../../../../../config";

import {
  CONFIRM_GENERAL_PARTNER_CORRESPONDENCE_ADDRESS_URL,
  ENTER_GENERAL_PARTNER_CORRESPONDENCE_ADDRESS_URL,
  POSTCODE_GENERAL_PARTNER_CORRESPONDENCE_ADDRESS_URL,
  TERRITORY_CHOICE_GENERAL_PARTNER_CORRESPONDENCE_ADDRESS_URL
} from "../../../../../controller/addressLookUp/url/registration";

import AddressPageType from "../../../../../controller/addressLookUp/PageType";
import GeneralPartnerBuilder, {
  generalPartnerLegalEntity,
  generalPartnerPerson
} from "../../../../builder/GeneralPartnerBuilder";
import TransactionGeneralPartner from "../../../../../../domain/entities/TransactionGeneralPartner";
import LimitedPartnershipBuilder from "../../../../builder/LimitedPartnershipBuilder";
import { enTranslationText, cyTranslationText } from "../../../../../../test/utils/locales";
describe("Enter Correspondence Address Page", () => {
  const URL = getUrl(ENTER_GENERAL_PARTNER_CORRESPONDENCE_ADDRESS_URL);
  const redirectUrl = getUrl(CONFIRM_GENERAL_PARTNER_CORRESPONDENCE_ADDRESS_URL);

  let generalPartner: TransactionGeneralPartner;

  beforeEach(() => {
    setLocalesEnabled(false);
    appDevDependencies.cacheRepository.feedCache({
      [appDevDependencies.transactionGateway.transactionId]: {
        sa_territory_choice: "unitedKingdom"
      }
    });
    appDevDependencies.generalPartnerGateway.feedGeneralPartners([]);

    generalPartner = new GeneralPartnerBuilder()
      .withId(appDevDependencies.generalPartnerGateway.generalPartnerId)
      .isPerson()
      .withServiceAddress()
      .build();

    appDevDependencies.generalPartnerGateway.feedGeneralPartners([generalPartner]);
  });

  describe("GET Enter general partners correspondence address", () => {
    it.each([
      ["en", "unitedKingdom"],
      ["cy", "unitedKingdom"],
      ["en", "overseas"],
      ["cy", "overseas"]
    ])(
      "should load enter general partners correspondence address page with %s text and %s territory",
      async (lang: string, territoryChoice: string) => {
        setLocalesEnabled(true);

        const translationText = lang === "en" ? enTranslationText : cyTranslationText;

        appDevDependencies.cacheRepository.feedCache({
          [appDevDependencies.transactionGateway.transactionId]: {
            sa_territory_choice: territoryChoice
          }
        });

        const res = await request(app).get(URL + `?lang=${lang}`);

        expect(res.status).toBe(200);
        testTranslations(res.text, translationText.address.enterAddress, [
          "registeredOfficeAddress",
          "principalPlaceOfBusinessAddress",
          "jurisdictionCountry",
          "postcodeMissing",
          "usualResidentialAddress",
          "principalOfficeAddress",
          "limitedPartner",
          "personWithSignificantControl",
          "postcodeOptional",
          "errorMessages"
        ]);

        if (lang === "cy") {
          expect(res.text).toContain("WELSH -");
        } else {
          expect(res.text).not.toContain("WELSH -");
        }

        expect(res.text).toContain(generalPartnerPerson.forename?.toUpperCase());
        expect(res.text).toContain(generalPartnerPerson.surname?.toUpperCase());
        expect(res.text).not.toContain(generalPartnerLegalEntity.legal_entity_name?.toUpperCase());

        expect(res.text).toContain(enTranslationText.buttons.saveAndContinue);

        const BACK_LINK_URL =
          territoryChoice === "overseas" ?
            getUrl(TERRITORY_CHOICE_GENERAL_PARTNER_CORRESPONDENCE_ADDRESS_URL)
            : getUrl(POSTCODE_GENERAL_PARTNER_CORRESPONDENCE_ADDRESS_URL);
        expect(res.text).toContain(BACK_LINK_URL);

        testCountryDropdown(res.text, translationText.countries, {
          territoryChoice,
          isUsualResidentialAddress: false
        });
      }
    );
  });

  describe("POST Enter general partners correspondence address Page", () => {
    it("should allow an English address when the partnership has a Welsh name ending", async () => {
      const limitedPartnership = new LimitedPartnershipBuilder()
        .withId(appDevDependencies.limitedPartnershipGateway.submissionId)
        .withNameEnding(NameEndingType.PC)
        .build();
      appDevDependencies.limitedPartnershipGateway.feedLimitedPartnerships([limitedPartnership]);

      const res = await request(app).post(URL).send({
        pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
        ...limitedPartnership.data?.registered_office_address
      });

      expect(res.status).toBe(302);
      expect(res.header.location).toBe(redirectUrl);
    });

    it("should redirect and add entered address to the cache", async () => {
      appDevDependencies.addressLookUpGateway.setError(false);
      appDevDependencies.cacheRepository.feedCache({
        [appDevDependencies.transactionGateway.transactionId]: {
          service_address: {
            address_line_1: "",
            address_line_2: "",
            country: "",
            locality: "",
            postal_code: "",
            premises: "",
            region: ""
          }
        }
      });
      const res = await request(app).post(URL).send({
        pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
        postal_code: "CF3 2DS",
        premises: "4",
        address_line_1: "DUNCALF STREET",
        address_line_2: "",
        locality: "STOKE-ON-TRENT",
        country: "England"
      });

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${redirectUrl}`);

      const cache = appDevDependencies.cacheRepository.cache;
      expect(cache?.[`${config.APPLICATION_CACHE_KEY}`]).toEqual({
        [appDevDependencies.transactionGateway.transactionId]: {
          service_address: {
            postal_code: "CF3 2DS",
            premises: "4",
            address_line_1: "DUNCALF STREET",
            address_line_2: "",
            locality: "STOKE-ON-TRENT",
            country: "England",
            region: undefined
          }
        }
      });
    });

    it("should redirect to the confirm general partners correspondence address page", async () => {
      const res = await request(app)
        .post(URL)
        .send({
          pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
          ...generalPartner.data?.service_address
        });

      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${redirectUrl}`);
    });

    it("should redirect to the error page when error occurs during Post", async () => {
      const res = await request(app).post(URL).send({
        pageType: "Invalid page type",
        country: ""
      });

      expect(res.status).toBe(500);
      expect(res.text).toContain(enTranslationText.errorPage.title);
    });

    it("should redirect if postcode is null", async () => {
      const res = await request(app).post(URL).send({
        pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
        postal_code: "",
        premises: "4",
        address_line_1: "DUNCALF STREET",
        address_line_2: "",
        locality: "STOKE-ON-TRENT",
        country: "France"
      });

      expect(res.status).toBe(302);
    });

    it("should not return a validation error when an overseas address and postcode does not conform to UK format", async () => {
      const res = await request(app)
        .post(URL)
        .send({
          pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
          ...generalPartner.data?.service_address,
          postal_code: "here",
          country: "Vatican City"
        });

      const redirectUrl = getUrl(CONFIRM_GENERAL_PARTNER_CORRESPONDENCE_ADDRESS_URL);
      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${redirectUrl}`);
    });

    it("should return a validation error when a UK address and postcode format is invalid", async () => {
      const res = await request(app)
        .post(URL)
        .send({
          pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
          ...generalPartner.data?.service_address,
          postal_code: "here"
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.postcodeFormat);
      expect(res.text).toContain(enTranslationText.govUk.error.title);
      expect(res.text).toContain(
        `${generalPartner.data?.forename?.toUpperCase()} ${generalPartner.data?.surname?.toUpperCase()}`
      );
    });

    it("should not return validation errors when address fields contain valid but non alpha-numeric characters", async () => {
      const res = await request(app)
        .post(URL)
        .send({
          pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
          ...generalPartner.data?.service_address,
          premises: "-,.:; &@$£¥€'?!/\\řśŝşšţťŧùúûüũūŭůűųŵẁẃẅỳýŷÿźżžñńņňŋòóôõöøōŏőǿœŕŗàáâãäåāăąæǽçćĉċč",
          address_line_1: "()[]{}<>*=#%+ÀÁÂÃÄÅĀĂĄÆǼÇĆĈĊČÞĎÐÈÉÊËĒĔĖĘĚĜĞĠĢ",
          address_line_2: "ĤĦÌÍÎÏĨĪĬĮİĴĶĹĻĽĿŁÑŃŅŇŊÒÓÔÕÖØŌŎŐǾŒŔŖŘŚŜŞŠŢŤŦ",
          locality: "ÙÚÛÜŨŪŬŮŰŲŴẀẂẄỲÝŶŸŹŻŽa-zÀÖØſƒǺẀỲ",
          region: "þďðèéêëēĕėęěĝģğġĥħìíîïĩīĭįĵķĺļľŀł"
        });

      const redirectUrl = getUrl(CONFIRM_GENERAL_PARTNER_CORRESPONDENCE_ADDRESS_URL);
      expect(res.status).toBe(302);
      expect(res.text).toContain(`Redirecting to ${redirectUrl}`);
    });

    it("should return validation errors when address fields contain invalid characters", async () => {
      const res = await request(app)
        .post(URL)
        .send({
          pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
          ...generalPartner.data?.service_address,
          premises: "±",
          address_line_1: "±",
          address_line_2: "±",
          locality: "±",
          region: "±"
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.premisesInvalid);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.addressLine1Invalid);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.addressLine2Invalid);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.localityInvalid);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.regionInvalid);
      expect(res.text).toContain(enTranslationText.govUk.error.title);
    });

    it("should return validation errors when address fields exceed character limit", async () => {
      const res = await request(app)
        .post(URL)
        .send({
          pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
          ...generalPartner.data?.service_address,
          premises: "toomanycharacters".repeat(13),
          address_line_1: "toomanycharacters".repeat(4),
          address_line_2: "toomanycharacters".repeat(4),
          locality: "toomanycharacters".repeat(4),
          region: "toomanycharacters".repeat(4)
        });

      expect(res.status).toBe(200);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.premisesLength);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.addressLine1Length);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.addressLine2Length);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.localityLength);
      expect(res.text).toContain(enTranslationText.errorMessages.address.enterAddress.regionLength);
    });

    describe("UK not mainland", () => {
      describe("uk territory", () => {
        it("should return an error if the postcode is from Jersey", async () => {
          const res = await request(app)
            .post(URL)
            .send({
              pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
              ...generalPartner.data?.service_address,
              postal_code: "JE2 3AA"
            });

          expect(res.status).toBe(200);
          expect(res.text).toContain(`Enter a UK mainland postcode`);
        });

        it("should return an error if the postcode is from Guernsey", async () => {
          const res = await request(app)
            .post(URL)
            .send({
              pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
              ...generalPartner.data?.service_address,
              postal_code: "GY1 2AL"
            });

          expect(res.status).toBe(200);
          expect(res.text).toContain(`Enter a UK mainland postcode`);
        });

        it("should return an error if the postcode is from Isle of Man", async () => {
          const res = await request(app)
            .post(URL)
            .send({
              pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
              ...generalPartner.data?.service_address,
              postal_code: "IM2 4NN"
            });

          expect(res.status).toBe(200);
          expect(res.text).toContain(`Enter a UK mainland postcode`);
        });
      });

      describe("non uk territory", () => {
        it("should return an error if the postcode is from Jersey", async () => {
          const res = await request(app)
            .post(URL)
            .send({
              pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
              ...generalPartner.data?.service_address,
              postal_code: "JE2 3AA",
              country: "Jersey"
            });

          expect(res.status).toBe(302);
        });

        it("should return an error if the postcode is from Guernsey", async () => {
          const res = await request(app)
            .post(URL)
            .send({
              pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
              ...generalPartner.data?.service_address,
              postal_code: "GY1 2AL",
              country: "Guernsey"
            });

          expect(res.status).toBe(302);
        });

        it("should return an error if the postcode is from Isle of Man", async () => {
          const res = await request(app)
            .post(URL)
            .send({
              pageType: AddressPageType.enterGeneralPartnerCorrespondenceAddress,
              ...generalPartner.data?.service_address,
              postal_code: "IM2 4NN",
              country: "Isle of Man"
            });

          expect(res.status).toBe(302);
        });
      });
    });
  });
});
