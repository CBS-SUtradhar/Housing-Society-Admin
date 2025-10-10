

// APICall.jsx
import axios from "axios";
import { AddNoticeUrl, GetBuildingsUrl, GetMemberUrl, GetSocietiesUrl,  GetUserlistUrl, GetWingsUrl, LoginUrl, PropertyRegisterUrl, SocietyAdminInvitationUrl, UpdateRegisteredApiUrl,  } from "./URL";

const postAPI = async (url, body) => {
  console.log("POST",url, body);
  const resp = await axios.post(url, body);
  return resp.data;
};



export const LoginApi = (payload) => postAPI(LoginUrl, payload);

export const GetMemberApi = async (payload) => {
  const resp = await axios.post(GetMemberUrl, payload);
  return resp.data;
};
// export const GetSocietiesApi = async (payload) => {
//   const resp = await axios.post(GetSocietiesUrl, payload);
//   return resp.data;
// };

export const UpdateRegisteredApi = (payload) => postAPI(UpdateRegisteredApiUrl, payload);
export const SocietyAdminInvitationApi = (payload) => postAPI(SocietyAdminInvitationUrl, payload);

export const GetUserlistApi = (payload) => postAPI(GetUserlistUrl, payload);
export const PropertyRegisterApi = (payload) => postAPI(PropertyRegisterUrl, payload);
  export const AddNoticeApi=(Payload)=>postAPI(AddNoticeUrl,Payload)

  //getsocietis
  export const GetSocietyApi = async () => {
  const resp = await axios.post(GetSocietiesUrl);
  return resp.data;
};

// export const GetBuildingsApi = async () => {
//   const resp = await axios.post(GetBuildingsUrl);
//   return resp.data;
// };
export const GetBuildingsApi = async ({ society_id }) => {
  const resp = await axios.post(GetBuildingsUrl, { society_id });
  return resp.data;
};


// export const GetWingsApi = async (buildingId) => {
//   const resp = await axios.post(GetWingsUrl);
//   return resp.data;
// };
export const GetWingsApi = async (payload) => {
  return axios.post(
    "https://housingsociety.sutradhar.tech/dev/backend/api/v1/getwings/",
    payload,
    {
      headers: { "Content-Type": "application/json" },
    }
  );
};