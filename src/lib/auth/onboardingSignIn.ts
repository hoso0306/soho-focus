import { loadAppSetting, saveAppSetting } from "@/lib/appSettings";
import { LOCAL_EDITION } from "@/lib/edition";

const SIGN_IN_SKIPPED_KEY = "recordly.onboarding.signInSkipped";

export function hasSkippedOnboardingSignIn(): boolean {
	return LOCAL_EDITION || loadAppSetting<boolean>(SIGN_IN_SKIPPED_KEY) === true;
}

export function saveSkippedOnboardingSignIn(): boolean {
	return saveAppSetting(SIGN_IN_SKIPPED_KEY, true);
}
