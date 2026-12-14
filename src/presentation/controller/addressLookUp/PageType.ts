import { PageDefault } from "../PageRouting";
import PageType from "../PageType";

enum AddressPageType {
  // LIMITED PARTNERSHIP

  // registered office address
  postcodeRegisteredOfficeAddress = "postcode-registered-office-address",
  chooseRegisteredOfficeAddress = "choose-registered-office-address",
  enterRegisteredOfficeAddress = "enter-registered-office-address",
  confirmRegisteredOfficeAddress = "confirm-registered-office-address",

  // principal place of business
  postcodePrincipalPlaceOfBusinessAddress = "postcode-principal-place-of-business",
  choosePrincipalPlaceOfBusinessAddress = "choose-principal-place-of-business",
  enterPrincipalPlaceOfBusinessAddress = "enter-principal-place-of-business",
  confirmPrincipalPlaceOfBusinessAddress = "confirm-principal-place-of-business",

  // GENERAL PARTNER

  // usual residential address - Person
  territoryChoiceGeneralPartnerUsualResidentialAddress = "uk-or-overseas-general-partner-usual-residential-address",
  postcodeGeneralPartnerUsualResidentialAddress = "postcode-general-partner-usual-residential-address",
  chooseGeneralPartnerUsualResidentialAddress = "choose-general-partner-usual-residential-address",
  enterGeneralPartnerUsualResidentialAddress = "enter-general-partner-usual-residential-address",
  confirmGeneralPartnerUsualResidentialAddress = "confirm-general-partner-usual-residential-address",

  // correspondence address - Person
  territoryChoiceGeneralPartnerCorrespondenceAddress = "uk-or-overseas-general-partner-correspondence-address",
  postcodeGeneralPartnerCorrespondenceAddress = "postcode-general-partner-correspondence-address",
  chooseGeneralPartnerCorrespondenceAddress = "choose-general-partner-correspondence-address",
  enterGeneralPartnerCorrespondenceAddress = "enter-general-partner-correspondence-address",
  confirmGeneralPartnerCorrespondenceAddress = "confirm-general-partner-correspondence-address",

  // principal office address - Legal Entity
  territoryChoiceGeneralPartnerPrincipalOfficeAddress = "uk-or-overseas-general-partner-principal-office-address",
  postcodeGeneralPartnerPrincipalOfficeAddress = "postcode-general-partner-principal-office-address",
  chooseGeneralPartnerPrincipalOfficeAddress = "choose-general-partner-principal-office-address",
  enterGeneralPartnerPrincipalOfficeAddress = "enter-general-partner-principal-office-address",
  confirmGeneralPartnerPrincipalOfficeAddress = "confirm-general-partner-principal-office-address",

  // LIMITED PARTNER

  // usual residential address - Person
  territoryChoiceLimitedPartnerUsualResidentialAddress = "uk-or-overseas-limited-partner-usual-residential-address",
  postcodeLimitedPartnerUsualResidentialAddress = "postcode-limited-partner-usual-residential-address",
  chooseLimitedPartnerUsualResidentialAddress = "choose-limited-partner-usual-residential-address",
  enterLimitedPartnerUsualResidentialAddress = "enter-limited-partner-usual-residential-address",
  confirmLimitedPartnerUsualResidentialAddress = "confirm-limited-partner-usual-residential-address",

  // principal office address - Legal entity
  territoryChoiceLimitedPartnerPrincipalOfficeAddress = "uk-or-overseas-limited-partner-principal-office-address",
  postcodeLimitedPartnerPrincipalOfficeAddress = "postcode-limited-partner-principal-office-address",
  chooseLimitedPartnerPrincipalOfficeAddress = "choose-limited-partner-principal-office-address",
  enterLimitedPartnerPrincipalOfficeAddress = "enter-limited-partner-principal-office-address",
  confirmLimitedPartnerPrincipalOfficeAddress = "confirm-limited-partner-principal-office-address",

  // PERSON WITH SIGNIFICANT CONTROL

  // principal office address - Relevant Legal Entity
  territoryChoicePersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress = "uk-or-overseas-person-with-significant-control-relevant-legal-entity-principal-office-address",
  postcodePersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress = "postcode-person-with-significant-control-relevant-legal-entity-principal-office-address",
  choosePersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress = "choose-person-with-significant-control-relevant-legal-entity-principal-office-address",
  enterPersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress = "enter-person-with-significant-control-relevant-legal-entity-principal-office-address",
  confirmPersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress = "confirm-person-with-significant-control-relevant-legal-entity-principal-office-address",

  // principal office address - Other Registrable Person
  territoryChoicePersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress = "uk-or-overseas-person-with-significant-control-other-registrable-person-principal-office-address",
  postcodePersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress = "postcode-person-with-significant-control-other-registrable-person-principal-office-address",
  choosePersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress = "choose-person-with-significant-control-other-registrable-person-principal-office-address",
  enterPersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress = "enter-person-with-significant-control-other-registrable-person-principal-office-address",
  confirmPersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress = "confirm-person-with-significant-control-other-registrable-person-principal-office-address",

  // usual residential address - Individual Person
  territoryChoicePersonWithSignificantControlIndividualPersonUsualResidentialAddress = "uk-or-overseas-person-with-significant-control-individual-person-usual-residential-address",
  postcodePersonWithSignificantControlIndividualPersonUsualResidentialAddress = "postcode-person-with-significant-control-individual-person-usual-residential-address",
  choosePersonWithSignificantControlIndividualPersonUsualResidentialAddress = "choose-person-with-significant-control-individual-person-usual-residential-address",
  enterPersonWithSignificantControlIndividualPersonUsualResidentialAddress = "enter-person-with-significant-control-individual-person-usual-residential-address",
  confirmPersonWithSignificantControlIndividualPersonUsualResidentialAddress = "confirm-person-with-significant-control-individual-person-usual-residential-address",

  // correspondence address - Individual Person
  territoryChoicePersonWithSignificantControlIndividualPersonCorrespondenceAddress = "uk-or-overseas-person-with-significant-control-individual-person-correspondence-address",
  postcodePersonWithSignificantControlIndividualPersonCorrespondenceAddress = "postcode-person-with-significant-control-individual-person-correspondence-address",
  choosePersonWithSignificantControlIndividualPersonCorrespondenceAddress = "choose-person-with-significant-control-individual-person-correspondence-address",
  enterPersonWithSignificantControlIndividualPersonCorrespondenceAddress = "enter-person-with-significant-control-individual-person-correspondence-address",
  confirmPersonWithSignificantControlIndividualPersonCorrespondenceAddress = "confirm-person-with-significant-control-individual-person-correspondence-address"
}

export const LIMITED_PARTNERSHIP_POSTCODE_PAGES: Set<PageType | PageDefault> = new Set([
  AddressPageType.postcodeRegisteredOfficeAddress,
  AddressPageType.postcodePrincipalPlaceOfBusinessAddress
]);

export const LIMITED_PARTNERSHIP_MANUAL_PAGES: Set<PageType | PageDefault> = new Set([
  AddressPageType.enterRegisteredOfficeAddress,
  AddressPageType.enterPrincipalPlaceOfBusinessAddress
]);

export const LIMITED_PARTNERSHIP_CONFIRM_PAGES: Set<PageType | PageDefault> = new Set([
  AddressPageType.confirmRegisteredOfficeAddress,
  AddressPageType.confirmPrincipalPlaceOfBusinessAddress
]);

export const MANUAL_PAGES: Set<PageType | PageDefault> = new Set([
  ...LIMITED_PARTNERSHIP_MANUAL_PAGES,
  AddressPageType.enterGeneralPartnerUsualResidentialAddress,
  AddressPageType.enterGeneralPartnerPrincipalOfficeAddress,
  AddressPageType.enterGeneralPartnerCorrespondenceAddress,
  AddressPageType.enterLimitedPartnerUsualResidentialAddress,
  AddressPageType.enterLimitedPartnerPrincipalOfficeAddress,
  AddressPageType.enterPersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress,
  AddressPageType.enterPersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress,
  AddressPageType.enterPersonWithSignificantControlIndividualPersonUsualResidentialAddress,
  AddressPageType.enterPersonWithSignificantControlIndividualPersonCorrespondenceAddress
]);

export const isManualAddressPageType = (pageType: string): boolean => {
  return MANUAL_PAGES.has(pageType as AddressPageType);
};

export const CHOOSE_PAGES: Set<PageType | PageDefault> = new Set([
  AddressPageType.chooseRegisteredOfficeAddress,
  AddressPageType.choosePrincipalPlaceOfBusinessAddress,
  AddressPageType.chooseGeneralPartnerUsualResidentialAddress,
  AddressPageType.chooseGeneralPartnerPrincipalOfficeAddress,
  AddressPageType.chooseGeneralPartnerCorrespondenceAddress,
  AddressPageType.chooseLimitedPartnerUsualResidentialAddress,
  AddressPageType.chooseLimitedPartnerPrincipalOfficeAddress,
  AddressPageType.choosePersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress,
  AddressPageType.choosePersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress,
  AddressPageType.choosePersonWithSignificantControlIndividualPersonUsualResidentialAddress,
  AddressPageType.choosePersonWithSignificantControlIndividualPersonCorrespondenceAddress
]);

export const GENERAL_PARTNER_PAGES: Set<PageType | PageDefault> = new Set([
  AddressPageType.territoryChoiceGeneralPartnerCorrespondenceAddress,
  AddressPageType.territoryChoiceGeneralPartnerPrincipalOfficeAddress,
  AddressPageType.territoryChoiceGeneralPartnerUsualResidentialAddress,
  AddressPageType.postcodeGeneralPartnerUsualResidentialAddress,
  AddressPageType.postcodeGeneralPartnerCorrespondenceAddress,
  AddressPageType.postcodeGeneralPartnerPrincipalOfficeAddress,
  AddressPageType.enterGeneralPartnerUsualResidentialAddress,
  AddressPageType.enterGeneralPartnerCorrespondenceAddress,
  AddressPageType.enterGeneralPartnerPrincipalOfficeAddress,

  AddressPageType.chooseGeneralPartnerUsualResidentialAddress,
  AddressPageType.chooseGeneralPartnerPrincipalOfficeAddress,
  AddressPageType.chooseGeneralPartnerCorrespondenceAddress,

  AddressPageType.confirmGeneralPartnerUsualResidentialAddress,
  AddressPageType.confirmGeneralPartnerPrincipalOfficeAddress,
  AddressPageType.confirmGeneralPartnerCorrespondenceAddress
]);

export const LIMITED_PARTNER_PAGES: Set<PageType | PageDefault> = new Set([
  AddressPageType.territoryChoiceLimitedPartnerUsualResidentialAddress,
  AddressPageType.territoryChoiceLimitedPartnerPrincipalOfficeAddress,
  AddressPageType.postcodeLimitedPartnerUsualResidentialAddress,
  AddressPageType.postcodeLimitedPartnerPrincipalOfficeAddress,
  AddressPageType.enterLimitedPartnerUsualResidentialAddress,
  AddressPageType.enterLimitedPartnerPrincipalOfficeAddress,
  AddressPageType.chooseLimitedPartnerUsualResidentialAddress,
  AddressPageType.chooseLimitedPartnerPrincipalOfficeAddress,
  AddressPageType.confirmLimitedPartnerUsualResidentialAddress,
  AddressPageType.confirmLimitedPartnerPrincipalOfficeAddress
]);

export const PERSON_WITH_SIGNIFICANT_CONTROL_PAGES: Set<PageType | PageDefault> = new Set([
  AddressPageType.territoryChoicePersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress,
  AddressPageType.postcodePersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress,
  AddressPageType.enterPersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress,
  AddressPageType.choosePersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress,
  AddressPageType.confirmPersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress,

  AddressPageType.territoryChoicePersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress,
  AddressPageType.postcodePersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress,
  AddressPageType.enterPersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress,
  AddressPageType.choosePersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress,
  AddressPageType.confirmPersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress,

  AddressPageType.territoryChoicePersonWithSignificantControlIndividualPersonUsualResidentialAddress,
  AddressPageType.postcodePersonWithSignificantControlIndividualPersonUsualResidentialAddress,
  AddressPageType.enterPersonWithSignificantControlIndividualPersonUsualResidentialAddress,
  AddressPageType.choosePersonWithSignificantControlIndividualPersonUsualResidentialAddress,
  AddressPageType.confirmPersonWithSignificantControlIndividualPersonUsualResidentialAddress,

  AddressPageType.territoryChoicePersonWithSignificantControlIndividualPersonCorrespondenceAddress,
  AddressPageType.postcodePersonWithSignificantControlIndividualPersonCorrespondenceAddress,
  AddressPageType.enterPersonWithSignificantControlIndividualPersonCorrespondenceAddress,
  AddressPageType.choosePersonWithSignificantControlIndividualPersonCorrespondenceAddress,
  AddressPageType.confirmPersonWithSignificantControlIndividualPersonCorrespondenceAddress
]);

export const isConfirmLimitedPartnershipAddressPageType = (pageType: string): boolean => {
  return [
    AddressPageType.confirmRegisteredOfficeAddress,
    AddressPageType.confirmPrincipalPlaceOfBusinessAddress
  ].includes(pageType as AddressPageType);
};

export const isConfirmGeneralPartnerAddressPageType = (pageType: string): boolean => {
  return [
    AddressPageType.confirmGeneralPartnerUsualResidentialAddress,
    AddressPageType.confirmGeneralPartnerCorrespondenceAddress,
    AddressPageType.confirmGeneralPartnerPrincipalOfficeAddress
  ].includes(pageType as AddressPageType);
};

export const isConfirmLimitedPartnerAddressPageType = (pageType: string): boolean => {
  return [
    AddressPageType.confirmLimitedPartnerUsualResidentialAddress,
    AddressPageType.confirmLimitedPartnerPrincipalOfficeAddress
  ].includes(pageType as AddressPageType);
};

export const isConfirmPersonWithSignificantControlAddressPageType = (pageType: string): boolean => {
  return [
    AddressPageType.confirmPersonWithSignificantControlRelevantLegalEntityPrincipalOfficeAddress,
    AddressPageType.confirmPersonWithSignificantControlOtherRegistrablePersonPrincipalOfficeAddress,
    AddressPageType.confirmPersonWithSignificantControlIndividualPersonUsualResidentialAddress,
    AddressPageType.confirmPersonWithSignificantControlIndividualPersonCorrespondenceAddress
  ].includes(pageType as AddressPageType);
};

export const isConfirmAddressPageType = (pageType: string): boolean => {
  return (
    isConfirmLimitedPartnershipAddressPageType(pageType) ||
    isConfirmGeneralPartnerAddressPageType(pageType) ||
    isConfirmLimitedPartnerAddressPageType(pageType) ||
    isConfirmPersonWithSignificantControlAddressPageType(pageType)
  );
};

export default AddressPageType;
