import FB from "fb";

FB.options({ version: "v16.0" });

export const verifyFacebookToken = async (accessToken: string) => {
  FB.setAccessToken(accessToken);
  const response = await FB.api("/me", { fields: ["id", "name", "email"] });
  return {
    providerId: response.id,
    email: response.email,
    fullName: response.name,
  };
};
