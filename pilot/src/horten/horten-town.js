/**
 * @file Builds what is drawn by hand around Storgata and Torget in Horten.
 */
import { fillBusYard } from '../bus-factory/factory-yard.js';
import { buildNewHall } from '../bus-factory/new-hall.js';
import { openOldFactory } from '../bus-factory/old-factory.js';
import { buildHospitalGrounds } from '../hospital/hospital-grounds.js';
import { buildHospital } from '../hospital/hospital.js';
import { buildNursesHome } from '../hospital/nurses-home.js';
import { sharedTile } from '../houses/house-types.js';
import { standCars } from '../outdoors/cars.js';
import { raiseAppell } from '../monuments/appell.js';
import { raiseApenesStone } from '../monuments/apenes-stone.js';
import { buildLuckyWell } from '../monuments/lucky-well.js';
import { raiseDrinkingBoy } from '../monuments/drinking-boy.js';
import { raiseFrogGirl } from '../monuments/frog-girl.js';
import { raiseParkFigures } from '../monuments/park-figures.js';
import { raisePaulsenStatues } from '../monuments/paulsen-statues.js';
import { buildApenesStation } from './apenes-station.js';
import { buildBilhuset } from './bilhuset.js';
import { fillFactoryYard } from './cable-drums.js';
import { buildBankAtTheSquare } from './bank-at-the-square.js';
import { buildBorreSavingsBank } from './borre-savings-bank.js';
import { buildBpStations } from './bp-petrol.js';
import { layCanalBanks } from './canal-banks.js';
import { buildCanalBridge } from './canal-bridge.js';
import { buildCanalHarbour } from './canal-harbour.js';
import { buildCemeteryChapel } from './cemetery-chapel.js';
import { placeCemeteryStones } from './cemetery.js';
import { buildArchedHall } from './arched-hall.js';
import { buildRoundHuts } from './round-huts.js';
import { buildBatteryFactory } from './battery-factory.js';
import { buildBreakwater } from './breakwater.js';
import { buildCanalMouth } from './canal-mouth.js';
import { buildCanalShore } from './canal-shore.js';
import { buildCinema } from './cinema.js';
import { buildCoalYard } from './coal-yard.js';
import { buildAlfredBerg } from './alfred-berg.js';
import { buildFireStation } from './fire-station.js';
import { layFishShopFront } from './fish-shop.js';
import { buildFountain } from './fountain.js';
import { buildFolkSchool } from './folk-school.js';
import { buildGjengangeren } from './gjengangeren.js';
import { setUpMarket } from './market.js';
import { buildGrandHorten } from './grand-horten.js';
import { buildBaggerodHotel } from './baggerod-hotel.js';
import { buildGymnasSite } from './gymnas-site.js';
import { buildGymnas } from './gymnas.js';
import { buildMethodistChurch } from './methodist-church.js';
import { buildPrivateBank } from './private-bank.js';
import { buildRedSchool } from './red-school.js';
import { buildSavingsBank } from './savings-bank.js';
import { lightGravelPitch } from './pitch-lamps.js';
import { dressBookshop } from './bookshop-front.js';
import { dressBrickHouse } from './brick-gable.js';
import { dressMariusHouse } from './marius-house.js';
import { dressNavyClub } from './navy-club-front.js';
import { buildOilTanks } from './oil-tanks.js';
import { buildPond } from './pond.js';
import { buildSportsHouse } from './sports-house.js';
import { buildPhoneBoxes } from './phone-boxes.js';
import { buildSquareEdge } from './square-edge.js';
import { furnishSquare } from './square-furniture.js';
import { dressPreusFoto } from './preus-foto.js';
import { buildSquareThings } from './square-things.js';
import { buildStadium } from './stadium.js';
import { buildStorgataNineteen } from './storgata-nineteen.js';
import { paveStreets } from './street-paving.js';
import { buildTankerPier } from './tanker-pier.js';
import { dressTemperanceHall } from './temperance-hall.js';
import { buildTennisCourts } from './tennis-courts.js';
import { dressHortenAuto } from './horten-auto.js';
import { buildShellStation } from './shell-storgata.js';
import { buildUndergroundToilets } from './underground-toilets.js';
import { buildWexahlYard } from './wexahl-yard.js';
import { buildWoodenBridge } from './wooden-bridge.js';
import { buildSmallestStreets } from './playground.js';

/**
 * Cars at the camp by the canal, on the square at Karljohansvern and by the battery factory, where they stood in the
 * aerial photo of 18 May 1964. Kinds and colours are assumed.
 */
const CAMP_CARS = [
  [2087.6, 4167.4, 'car', '#2b3338', 25],
  [2088.2, 4163.8, 'car', '#cfcabd', 25],
  [1975.4, 4540.6, 'car', '#dcd6c6', 90],
  [1978.4, 4540.4, 'car', '#31424c', 90],
  [1981.2, 4540.2, 'van', '#4b5548', 90],
  [1984, 4540, 'car', '#e2ddd0', 90],
  [1976.2, 4552.6, 'car', '#d8d2c2', 0],
  [2244, 3767.4, 'car', '#e0dccf', 27],
  [2249.4, 3770.4, 'car', '#293540', 27],
];

/**
 * Cars on Torget, each in a place where one stood in the aerial photo of 18 May 1964, and light or dark as it is there.
 * Kinds and colours are assumed.
 */
const TORGET_CARS = [
  [1706.5, 3746.8, 'car', '#27435f', 47],
  [1709.2, 3744.6, 'car', '#d9d3c0', 47],
  [1712.2, 3742.2, 'car', '#1f2326', 47],
  [1714.6, 3740.2, 'van', '#ddd7c6', 47],
  [1706.6, 3730.8, 'car', '#e4e0d4', -38],
  [1705.6, 3728.6, 'car', '#20262b', -38],
  [1703.6, 3726.6, 'car', '#7fa08e', -38],
  [1702.2, 3724.8, 'car', '#e0dccf', -38],
  [1700.4, 3722.6, 'car', '#23303d', -38],
  [1698, 3720, 'car', '#dccb8f', -38],
  [1696.6, 3718.2, 'car', '#2b2d30', -38],
  [1691.4, 3713, 'car', '#d9d5ca', -38],
  [1711.4, 3727.6, 'car', '#8a9a9c', -42],
  [1707.6, 3723.8, 'car', '#4a5358', -42],
  [1706.4, 3720.8, 'car', '#dcd7c9', -42],
  [1727, 3729.6, 'car', '#262b30', 45],
  [1729, 3727.4, 'car', '#e2ddcf', 45],
  [1731, 3725.6, 'car', '#3a4550', 45],
  [1732.8, 3724.2, 'car', '#5f86a0', 45],
  [1735, 3722.6, 'van', '#e5e1d5', 45],
  [1736.8, 3720.8, 'car', '#2c3a45', 45],
  [1738.4, 3718.8, 'car', '#191c1f', 45],
  [1740.6, 3717.2, 'car', '#3f6152', 45],
  [1742.6, 3715.4, 'car', '#e6e2d6', 45],
  [1748.8, 3709.6, 'car', '#ddd9cc', 60],
  [1717.4, 3717.4, 'car', '#d8d3c4', -40],
  [1720.4, 3718.6, 'car', '#8d8a80', -40],
  [1724.2, 3716, 'car', '#8a3b2f', -42],
  [1721.8, 3713, 'car', '#ece8dc', -40],
  [1719.4, 3710.8, 'car', '#dad6c9', -40],
  [1717, 3708.4, 'car', '#30383d', -40],
  [1715.4, 3705.8, 'car', '#e7e3d8', -40],
  [1711.6, 3709.2, 'car', '#23272b', -42],
  [1709.4, 3706.8, 'car', '#5c6970', -40],
  [1707.6, 3705, 'car', '#bcd0d6', -40],
  [1713.6, 3702.6, 'car', '#e9e5da', -40],
  [1709.6, 3700.2, 'car', '#5a2326', -40],
  [1707.6, 3698, 'car', '#e0dccf', -40],
  [1721.4, 3690, 'car', '#c9d3c2', -52],
  [1723.6, 3692, 'car', '#a3a69f', -52],
  [1725.8, 3693.2, 'car', '#7d8a92', -52],
  [1728, 3695, 'car', '#d8c79a', -52],
  [1730.6, 3696.6, 'car', '#4a1f22', -55],
  [1732.8, 3698.4, 'car', '#e2decf', -60],
  [1735.4, 3699.4, 'car', '#24463c', -72],
  [1738.6, 3699.4, 'car', '#efebe0', -80],
];

/**
 * Builds the streets, the hand-drawn houses and the things on the square.
 */
export function buildHortenTown() {
  paveStreets();
  buildStorgataNineteen();
  buildGrandHorten();
  buildBaggerodHotel();
  buildMethodistChurch();
  buildSavingsBank();
  buildBorreSavingsBank();
  buildBankAtTheSquare();
  buildPrivateBank();
  buildRedSchool();
  buildFolkSchool();
  buildGymnas();
  buildGymnasSite();
  raisePaulsenStatues();
  raiseAppell();
  raiseParkFigures();
  raiseFrogGirl();
  raiseDrinkingBoy();
  raiseApenesStone();
  buildLuckyWell();
  buildSmallestStreets();
  buildCinema();
  buildSquareThings();
  buildPhoneBoxes();
  furnishSquare();
  buildSquareEdge();
  buildFireStation();
  layFishShopFront();
  buildAlfredBerg();
  dressPreusFoto();
  dressBookshop();
  dressBrickHouse();
  dressTemperanceHall();
  dressMariusHouse();
  dressNavyClub();
  buildFountain();
  fillFactoryYard();
  buildUndergroundToilets();
  setUpMarket();
  buildBilhuset();
  buildApenesStation();
  buildShellStation();
  dressHortenAuto();
  buildBpStations();
  buildWexahlYard();
  buildGjengangeren();
  buildHospital();
  buildHospitalGrounds();
  buildNursesHome();
  buildNewHall();
  openOldFactory();
  fillBusYard();
  buildStadium();
  buildSportsHouse();
  lightGravelPitch();
  buildTennisCourts();
  buildPond();
  buildCemeteryChapel();
  placeCemeteryStones();
  buildCanalBridge();
  buildWoodenBridge();
  buildCanalHarbour();
  buildBreakwater();
  layCanalBanks();
  buildOilTanks();
  buildCoalYard();
  buildTankerPier();
  buildArchedHall();
  buildBatteryFactory();
  buildRoundHuts();
  buildCanalMouth();
  buildCanalShore();
  standCars(TORGET_CARS, sharedTile(1700, 3740));
  standCars(CAMP_CARS, sharedTile(2080, 4160));
}
