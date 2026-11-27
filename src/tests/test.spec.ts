import { meta } from 'reporting-labs';
import { test, expect } from '../fixtures/auth.fixture';
import { Logger } from '../utils/LoggerUtils'

test("CBE XII File", async ({ userLogin }) => {

  let ecmNumber: string = "";

  const logInUser = 'COURIER';
  const pageObjectsManager = await userLogin(logInUser);
  const objCourierPage = pageObjectsManager.getPage();
  const objFileCBEXIIPage = pageObjectsManager.getFileCBEXIIPage();

  Logger.info(`Step 1: Logging in as ${logInUser}`);

  await objCourierPage.goto('/eccs');

  await objFileCBEXIIPage.fileCBEXII();

})