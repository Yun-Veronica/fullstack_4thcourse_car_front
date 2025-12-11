import axios, { type AxiosRequestConfig } from "axios";
import type { Car, CarEntry, CarResponse } from "../types.ts";
import { normalizeCarForApi } from "../utils";


const API_URL = import.meta.env.VITE_API_URL;

/**
 * Returns axios config with Authorization header if JWT exists in sessionStorage
 */

const getAxiosConfig = (): AxiosRequestConfig => {
  const token = sessionStorage.getItem("jwt");
  return {
    headers: {
      Authorization: token ?? "",
      "Content-Type": "application/json",
    },
  };
};

export const getCars = async (): Promise<CarResponse[]> => {
  const res = await axios.get(`${API_URL}/api/cars/`, getAxiosConfig());
  // If backend returns { _embedded: { cars: [...] } }, adapt here:
  // return res.data._embedded?.cars ?? [];
  return res.data;
};

export const addCar = async (car: Partial<Car>): Promise<CarResponse> => {
  const payload = normalizeCarForApi(car);
  try {
    const res = await axios.post(`${API_URL}/api/cars/`, payload, getAxiosConfig());
    return res.data;
  } catch (err: any) {
    console.error("ADD CAR ERROR:", err?.response?.status, err?.response?.data);
    throw err;
  }
};

export const updateCar = async (entry: CarEntry): Promise<CarResponse> => {
  const payload = normalizeCarForApi(entry.car);
  try {
    const res = await axios.put(`${API_URL}/api/cars/${entry.id}`, payload, getAxiosConfig());
    return res.data;
  } catch (err: any) {
    console.error("UPDATE CAR ERROR:", err?.response?.status, err?.response?.data);
    throw err;
  }
};


export const deleteCar = async (id: number): Promise<void> => {
  try {
    await axios.delete(`${API_URL}/api/cars/${id}`, getAxiosConfig());
  } catch (err: any) {
    console.error("DELETE CAR ERROR:", err?.response?.status, err?.response?.data);
    throw err;
  }
};
