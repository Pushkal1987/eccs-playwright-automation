import { RandomUtils } from "../../utils/RandomUtils";
import { DateUtils } from "../../utils/DateUtils";

export const feedIGMNumberData = {

    igmUpdationHeading: "IGM Number Updation",

    actualDateOfArrival: DateUtils.getCurrentDate(),
    actualTimeOfArrival: DateUtils.getCurrentTime(),
    
    igmNumber: RandomUtils.generateIGMNumber(),
}