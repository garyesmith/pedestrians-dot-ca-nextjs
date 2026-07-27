"use client";

export const dynamic = 'force-dynamic';

import { useActionState } from 'react'
import { useState } from "react";
import { submitModerateForm, FormState } from "@/lib/moderate-handler";
import { getArticleThumb } from '@/lib/get-article-thumb';
import HideButton from '@/components/hide-button';
import { geocodeAddress } from '@/lib/geocodio';
import { useEffect } from "react";
import { useRouter } from "next/navigation";

interface FormProps {
  articleId: string; 
  articleUrl: string;
}

const initialState: FormState = {
  success: false,
  message: '',
}

interface geoLocation {
  location: {
    lat: number;
    lng: number;
  }
}

type geoLocationList = geoLocation[];

export function ModerateForm({ articleId, articleUrl }: FormProps) {

  const router = useRouter();

  const [state, formAction, isPending] = useActionState(submitModerateForm, initialState)

  useEffect(() => {
    if (state.success) {
      router.refresh();
    }
  }, [state.success, router]);

  const [addressValue, setAddressValue] = useState("");
  const [cityValue, setCityValue] = useState("");
  const [categoryValue, setCategoryValue] = useState("collision");
  const [imageUrlValue, setImageUrlValue] = useState("");
  const [geoLat, setGeoLat] = useState("");
  const [geoLong, setGeoLong] = useState("");
  const [geoError, setGeoError] = useState("");

  const numericOptions = Array.from({ length: 10 }, (unused, i) => i);
 
  const handleGetThumb = async () => {
    console.log("Inside handleGetThumb()");
    console.log("articleID="+articleId +" and articleUrl="+articleUrl);
    const imageUrl = await getArticleThumb(articleId, articleUrl);
    console.log("imageUrl="+imageUrl);
    if (imageUrl != null && imageUrl.length) {
      setImageUrlValue(imageUrl);
    } else {
      setImageUrlValue('/icon-error.png');
    }

  }

  const handleGeocodeAndCity = async () => {
    if (addressValue) {
        var searchAddress=addressValue;
        if (!addressValue.toLowerCase().includes('canada')) {
          searchAddress+=', Canada';
        }
        if (!addressValue.toLowerCase().includes(', on') && !addressValue.toLowerCase().includes(',on')) {
          searchAddress=searchAddress.replace(', Canada', ', ON, Canada');
        } 
        if (typeof cityValue == "undefined" || !cityValue.length) {
          var cityAddress:string=searchAddress.replace(', ON, Canada','');
          var cityPart:Array<string> = cityAddress.split(',');
          var city:string|undefined = cityPart.at(-1);
          if (typeof city != "undefined") {
            setCityValue(city.trim());
          }
        }
        if (searchAddress!=addressValue) {
          setAddressValue(searchAddress);
        }
        var geoData = (await geocodeAddress(searchAddress)) as geoLocationList;
        if (geoData && geoData.length) {
          setGeoLat(geoData[0].location.lat.toString());
          setGeoLong(geoData[0].location.lng.toString());
          setGeoError("");
        } else {
          setGeoLat("");
          setGeoLong("");
          setGeoError("Geolocation failed. Please edit the address and try again.");
        }
    }
  } 

  function trimAndSetCityValue(cityInput:string) {
    setCityValue(cityInput.trim());
  }

  return (
    <form className="p-0 m-0 relative" action={formAction} key={articleId}>
      <input type="hidden" name="article-id" value={articleId} />
      <p>ENV: {process.env.VERCEL_URL}</p>
      <HideButton articleId={articleId} />
      <div className="mt-4">
        <p className="w-full">
          <label htmlFor="category" className="font-bold">Category:</label>
          <select
            id="category"
            name="category"
            required
            onChange={(e) => setCategoryValue(e.target.value)}
            className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
          >
            <option value="collision">Collision</option>
            <option value="news">News</option>
            <option value="other">Other</option>
          </select>
        </p>
        {categoryValue=="news" &&
        <div className="w-full my-3 clear-both h-[30px]">
          <button
            id="get_thumbnail"
            name="get_thumbnail"
            type="button"
            onClick={handleGetThumb} 
            className="bg-sky-500 hover:bg-sky-700 text-sm text-white font-bold py-1 px-2 rounded float-left"
          >Get Thumbnail</button>
          {imageUrlValue && <input id="image_url" name="image_url" type="hidden" disabled value={imageUrlValue} />}
          {imageUrlValue && <img src={imageUrlValue} className="w-[28px] h-auto block float-left ml-2" />}
        </div>
        }
        <p className="w-full">
          <label htmlFor="address" className="font-bold">Location:</label>
          <input
            id="address"
            name="address"
            type="text"
            value={addressValue}
            onChange={(e) => setAddressValue(e.target.value)} 
            required
            className="w-96 m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
          />
          <button
            id="geocode"
            name="geocode"
            type="button"
            onClick={handleGeocodeAndCity} 
            className="bg-sky-500 hover:bg-sky-700 text-sm text-white font-bold py-1 px-2 rounded disabled:hidden"
          >⌖ Locate</button>
          {addressValue && <input type="text" name="latitude" value={geoLat} onChange={(e) => setGeoLat(e.target.value)}  className="m-1 bg-gray-100 text-sm text-blue-400 py-1 w-24 px-2 rounded" /> }
          {addressValue && <span>,</span>}
          {addressValue && <input type="text" name="longitude" value={geoLong} onChange={(e) => setGeoLong(e.target.value)} className="m-1 bg-gray-100 text-sm text-blue-400 py-1 w-24 px-2 rounded" /> }
          {addressValue && geoLat && geoLong && <span className="text-sm text-blue-400">[<a href={`https://www.google.com/maps/search/${geoLat},${geoLong}`} className="font-bold hover:underline" target="_blank">TEST MAP ⇗</a>]</span>}
          {geoError && <span className="text-sm text-red-400">&nbsp; {geoError}</span>}
          
          {cityValue && <label htmlFor="city" className="font-bold ml-4">City:</label>}
          {cityValue && 
          <input 
            type="text"
            name="city"
            id="city"
            className="w-48 m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
            value={cityValue}
            onChange={(e) => trimAndSetCityValue(e.target.value)} 
            required
          />}
        </p>
        <div className="w-full flex flex-col lg:flex-row gap-4 mt-3">
          <div className="flex-1">
            <b>Date & Time</b><br />
            <label htmlFor="collision-date" className="w-12 inline-block hidden">Date:</label>
            <input
              id="collision-date"
              name="collision-date"
              type="date"
              required
              className="m-1 ml-0 bg-gray-100 text-sm text-black py-1 px-2 rounded min-w-[160px]"
            /><br />
            <label htmlFor="collision-timeofday"  className="w-12 inline-block hidden">Time:</label>
            <select
              id="collision-timeofday"
              name="collision-timeofday"
              required
              className="m-1 ml-0 bg-gray-100 text-sm text-black py-1 px-2 rounded min-w-[160px]"
            >
              <option value="Unknown Time">Unknown Time</option>
              <option value="Before Sunrise">Before Dawn</option>
              <option value="Morning">Morning</option>
              <option value="Afternoon">Afternoon</option>
              <option value="evening">Evening</option>
              <option value="After Sunset">After Sunset</option>
            </select>
          </div>
          <div className="flex-1">
            <b>Pedestrians</b><br />
            <label htmlFor="pedestrians-injured" className="w-24 inline-block">Injuries:</label>
            <select
              id="pedestrians-injured"
              name="pedestrians-injured"
              required
              className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
            >
              {numericOptions.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select><br />
             <label htmlFor="pedestrians-fatal" className="w-24 inline-block">Fatalities:</label>
            <select
              id="pedestrians-fatal"
              name="pedestrians-fatal"
              required
              className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
            >
              {numericOptions.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <b>Vehicle</b><br />
            <label htmlFor="occupants-injured" className="w-24 inline-block">Injuries:</label>
            <select
              id="occupants-injured"
              name="occupants-injured"
              required
              className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
            >
              {numericOptions.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select><br />
             <label htmlFor="occupants-fatal" className="w-24 inline-block">Fatalities:</label>
            <select
              id="occupants-fatal"
              name="occupants-fatal"
              required
              className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
            >
              {numericOptions.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <b>Other</b><br />
            <label htmlFor="other-injured" className="w-24 inline-block">Injuries:</label>
            <select
              id="other-injured"
              name="other-injured"
              required
              className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
            >
              {numericOptions.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select><br />
             <label htmlFor="occupants-fatal"  className="w-24 inline-block">Fatalities:</label>
            <select
              id="other-fatal"
              name="other-fatal"
              required
              className="m-1 bg-gray-100 text-sm text-black py-1 px-2 rounded"
            >
              {numericOptions.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <p>
              <br />
              <input name="hit-and-run" id="hit-and-run" type="checkbox" value="1" />&nbsp;
              <label htmlFor="hit-and-run">Hit &amp; Run</label>
            </p>
            <p>
              <input name="under-influence" id="under-influence" type="checkbox" value="1" />&nbsp;
              <label htmlFor="under-influence">DUI</label>
            </p>
            <p className="w-full block">
              <button 
                type="submit" 
                disabled={isPending} 
                className="bg-green-500 hover:bg-green-700 text-sm text-white font-bold py-1 px-2 rounded absolute bottom-0 right-0"
              >
                {isPending ? 'Sending...' : '✔ APPROVE'}
              </button>
            </p>
          </div>
        </div>

        {state.message && (
          <div
            className={`mt-4 p-3 rounded text-sm text-center ${
              state.success ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}
          >
            {state.message}
          </div>
        )}

      </div>
    </form>

  );
}
