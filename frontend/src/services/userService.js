import apiClient from "./apiClient";

export const updateCurrentUserProfile = async (payload) => {
  const { data } = await apiClient.patch("/users/me", payload);
  return data.data;
};

export const updateCurrentUserVisibility = async (payload) => {
  const { data } = await apiClient.patch("/users/visibility", payload);
  return data.data;
};

export const uploadProfilePicture = async (formData) => {
  const { data } = await apiClient.post("/users/profile-picture", formData, {
    headers: {
      "Content-Type": "multipart/form-data"
    }
  });
  return data.data;
};

export const deleteProfilePicture = async () => {
  const { data } = await apiClient.delete("/users/profile-picture");
  return data.data;
};
