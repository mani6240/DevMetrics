import apiClient from "./apiClient";

export const searchRecruiterTalent = async (filters = {}) => {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, value]) => value !== undefined && value !== null && value !== "")
  );
  const { data } = await apiClient.get("/recruiter/search", { params });
  return data.data;
};

export const fetchRecruiterSavedSearches = async () => {
  const { data } = await apiClient.get("/recruiter/saved-searches");
  return data.data;
};

export const createRecruiterSavedSearch = async (payload) => {
  const { data } = await apiClient.post("/recruiter/saved-searches", payload);
  return data.data;
};

export const deleteRecruiterSavedSearch = async (savedSearchId) => {
  const { data } = await apiClient.delete(`/recruiter/saved-searches/${savedSearchId}`);
  return data.data;
};

export const fetchSavedRecruiterCandidates = async () => {
  const { data } = await apiClient.get("/recruiter/saved");
  return data.data;
};

export const fetchOutreachTemplates = async () => {
  const { data } = await apiClient.get("/recruiter/outreach-templates");
  return data.data;
};

export const createOutreachTemplate = async (payload) => {
  const { data } = await apiClient.post("/recruiter/outreach-templates", payload);
  return data.data;
};

export const updateOutreachTemplate = async (templateId, payload) => {
  const { data } = await apiClient.patch(`/recruiter/outreach-templates/${templateId}`, payload);
  return data.data;
};

export const deleteOutreachTemplate = async (templateId) => {
  const { data } = await apiClient.delete(`/recruiter/outreach-templates/${templateId}`);
  return data.data;
};

export const saveRecruiterCandidate = async (developerId, payload = {}) => {
  const { data } = await apiClient.post(`/recruiter/save/${developerId}`, payload);
  return data.data;
};

export const removeRecruiterCandidate = async (developerId) => {
  const { data } = await apiClient.delete(`/recruiter/save/${developerId}`);
  return data.data;
};
