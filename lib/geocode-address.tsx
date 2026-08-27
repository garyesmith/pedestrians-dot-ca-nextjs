"use server";

import Geocodio from 'geocodio-library-node';

if (!process.env.GEOCODIO_API_KEY) {
  throw new Error('Missing GEOCODIO_API_KEY environment variable');
}

const geocoder = new Geocodio(process.env.GEOCODIO_API_KEY);

export async function geocodeAddress(address: string): Promise<any> {
  try {
    const response = await geocoder.geocode(address);
    return response.results;
  } catch (error) {
    return false;
  }
}