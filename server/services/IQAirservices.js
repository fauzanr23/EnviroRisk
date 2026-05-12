const axios = require("axios");
const {Climate} = require("../models")
const { Op } = require("sequelize");

const getCurrentHourRange = () => {
  const now = new Date();
  const start = new Date(now);
  start.setMinutes(0, 0, 0);

  const end = new Date(start);
  end.setHours(end.getHours() + 1);

  return { start, end };
};

const fetchIQAir = async (city, state, country = "Indonesia") => {
  try {
    const data = await axios.get("http://api.airvisual.com/v2/city", {
      params: {
        city,
        state,
        country,
        key: process.env.IQAIR_API_KEY,
      },
    });
    return data.data;
  } catch (error) {
    throw error;
  }
};

const storeIQAirData = async (data, locId) => {
  try {
    const newData = await Climate.findOrCreate({
        where: {
          LocationId: locId,
          timestamp: data.data.current.weather.ts,
        },
        defaults: {
            LocationId: locId,
            aqi: data.data.current.pollution.aqius,
            timestamp: data.data.current.weather.ts,
            temperature: data.data.current.weather.tp,
            humidity: data.data.current.weather.hu,
            heatIndex: data.data.current.weather.heatIndex,
        }
    })
    return newData
  } catch (error) {
    throw error;
  }
};
const fetchAndStore = async (city, state, locId, country = "Indonesia") => {
  try {
    const { start, end } = getCurrentHourRange();
    const cachedClimate = await Climate.findOne({
      where: {
        LocationId: locId,
        createdAt: {
          [Op.gte]: start,
          [Op.lt]: end,
        },
      },
      order: [["createdAt", "DESC"]],
    });

    if (cachedClimate) {
      return [cachedClimate, false];
    }

    const data = await fetchIQAir(city, state, country)

    const newData = await storeIQAirData(data, locId)

    return newData
  } catch (error) {
    throw error;
  }
};

module.exports = { fetchAndStore, fetchIQAir, storeIQAirData };
