import { createSlice } from "@reduxjs/toolkit";

const servicesSlice = createSlice({
  name: "auth",

  initialState: {
    services: [],
    allServices: [],
  },

  reducers: {
    setServices: (state, action) => {
      state.services = action.payload;
    },
    setAllServices: (state, action) => {
      state.allServices = action.payload;
    },
    upsertService: (state, action) => {
      const serviceId = String(action.payload._id || action.payload.id);
      const existingIndex = state.allServices.findIndex(
        (service) => String(service._id || service.id) === serviceId,
      );

      if (existingIndex === -1) {
        state.allServices.unshift(action.payload);
      } else {
        state.allServices[existingIndex] = action.payload;
      }
    },
    removeService: (state, action) => {
      const serviceId = String(action.payload);
      state.allServices = state.allServices.filter(
        (service) => String(service._id || service.id) !== serviceId,
      );
    },
  },
});

export const {
  setServices,
  setAllServices,
  upsertService,
  removeService,
} = servicesSlice.actions;

export default servicesSlice.reducer;
