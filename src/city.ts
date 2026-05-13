import cityList from './assets/city.json';
import { compare, convertArrayToObject } from './utils';
import { ICity } from './interface';

const KEYS = [
	"name",
	"countryCode",
	"stateCode",
	"latitude",
	"longitude",
];

const KEYS_WITH_LOCALES = [...KEYS, 'locales'];

let convertedCityList: ICity[] = [];
// Get a list of all cities.
function getAllCities(keys: string[] = KEYS): ICity[] {
	if (convertedCityList.length) {
		return convertedCityList;
	}

	const cityJSON: string[][] = cityList;
	const effectiveKeys = cityJSON?.[0]?.length === KEYS_WITH_LOCALES.length ? KEYS_WITH_LOCALES : keys ?? KEYS;
	convertedCityList = convertArrayToObject(effectiveKeys, cityJSON);
	convertedCityList = convertedCityList.map((city) => {
		const rawLocales = (city as unknown as { locales?: unknown }).locales;
		if (typeof rawLocales !== 'string') {
			return city;
		}

		try {
			return {
				...city,
				locales: JSON.parse(rawLocales),
			};
		} catch (error) {
			return city;
		}
	});
	return (convertedCityList as unknown as ICity[])
}

// Get a list of cities belonging to a specific state and country.
function getCitiesOfState(countryCode: string, stateCode: string): ICity[] {
	if (!stateCode) return [];
	if (!countryCode) return [];

	const cityList = getAllCities();
	const cities = (cityList as ICity[]).filter((value: { countryCode: string; stateCode: string }) => {
		return value.countryCode === countryCode && value.stateCode === stateCode;
	});

	return cities.sort(compare);
}

// Get a list of cities belonging to a specific country.
function getCitiesOfCountry(countryCode: string): ICity[] | undefined {
	if (!countryCode) return [];

	const cityList = getAllCities();
	const cities = (cityList as ICity[]).filter((value: { countryCode: string }) => {
		return value.countryCode === countryCode;
	});
	return cities.sort(compare);
}

function sortByStateAndName(cities: ICity[]): ICity[] {
	return cities.sort((a, b) => {
		const result = compare<ICity>(a, b, (entity) => {
			return `${entity.countryCode}-${entity.stateCode}`;
		});
		if (result !== 0) return result;
		return compare(a, b);
	});
}

export default {
	getAllCities,
	getCitiesOfState,
	getCitiesOfCountry,
	sortByStateAndName,
};
