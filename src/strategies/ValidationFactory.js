import TwitterStrategy from "./TwitterStrategy";
import LinkedInStrategy from "./LinkedInStrategy";
import InstagramStrategy from "./InstagramStrategy";

function getValidator(platform) {
  switch (platform) {
    case "Twitter":
      return TwitterStrategy;

    case "LinkedIn":
      return LinkedInStrategy;

    case "Instagram":
      return InstagramStrategy;

    default:
      return () => true;
  }
}

export default getValidator;