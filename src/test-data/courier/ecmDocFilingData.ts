import { DateUtils } from "../../utils/DateUtils";
import { RandomUtils } from "../../utils/RandomUtils";

export const ecmDocFilingData = {

    detailsOfAuthorizedCourierData: {
        courierRegistrationNumber: "ABCDA2597AACAMT",
        nameOfTheAuthorizedCourier: "MYPORTCOMPANY"
    },

    detailsOfOnboardCourierData: {
        nameOfTheOnBoardCourier: "Fedex India",
        address1: "Z-32,NARAINA WAREHOUSING SCHEME",
        address2: "Hawkins Road",
        city: "NEW DELHI",
        postalCode: "110028",
        state: "DELHI",
        country: "INDIA"
    },

    flightDetailsData: {
        airlines: "Aeroflot",
        flightNumber: "AA 1265",
        airportOfArrival: "AMT",
        airportOfShipment: "AAC",
        dateOfArrival: DateUtils.getCurrentDate(),
        timeOfArrival: DateUtils.getCurrentTime(),
    },

    mawbNumberCount: 1,
    mawbNumber: RandomUtils.generateMAWBNumber(),

    hawbNumberCount: 1,

    hawbDetailsData: {
        hawbNumber: RandomUtils.generateHAWBNumber(),
        caseOfCRN: "NO",
        numberOfPackages: "1",
        weight: "10",
        descriptionOfGoods: "Test"
    },

    detailsOfConsignorData: {
        nameOfTheConsignor: "COSMIC ENTERPRISES",
        address1: "Z-32,NARAINA WAREHOUSING SCHEME",
        address2: "Hawkins Road",
        city: "NEW DELHI",
        postalCode: "110028",
        state: "DELHI",
        country: "INDIA"
    },

    detailsOfConsigneeData: {
        nameOfTheConsignee: "COSMIC ENTERPRISES",
        address1: "Z-32,NARAINA WAREHOUSING SCHEME",
        address2: "Hawkins Road",
        city: "Bankok",
        postalCode: "343343",
        state: "Bankok",
        country: "THAILAND"
    },

    value: "10000",
    currency: "INR",
    shipmentToBeTransShipped: "YES",
    placeOfTransShipment: "Delhi",
    crnNumber: RandomUtils.generateCRNNumber(),
    
}
