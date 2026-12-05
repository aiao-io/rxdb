import { DAYS, MONS } from '../../shared/format';

/** 图库里一张初始照片的记录。 */
export interface PhotoSeed {
  readonly title: string;
  /** 随桌面发布的 WebP 文件名，不含扩展名。 */
  readonly asset: string;
  readonly place: string;
  readonly credit: string;
  readonly album: string;
  /** `YYYY-MM-DD`。 */
  readonly date: string;
  /** 复制与分享使用的公开地址，也是已保存样片的标识。 */
  readonly thumb: string;
  readonly fav: boolean;
}

/** 替换旧向日葵样片的照片。 */
export const SUNFLOWER_PHOTO: PhotoSeed = {
  title: 'Sunflower close-up',
  asset: 'sunflower',
  place: '',
  credit: 'Jim Bahn',
  album: 'Close-ups',
  date: '2022-09-27',
  thumb:
    'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Sunflower_close-up1.jpg/500px-Sunflower_close-up1.jpg',
  fav: false
};

/**
 * 图库的初始照片来自维基共享资源。内置 WebP 随桌面发布，署名和授权收录在 `public/assets/photos/CREDITS.txt`。
 */
export const PHOTO_SEED_DATA: readonly PhotoSeed[] = [
  {
    title: 'Sydney (AU), Coast, Australian Fur Seals',
    asset: 'sydney-fur-seals',
    place: 'Sydney, Australia',
    credit: 'Dietmar Rabich',
    album: 'Coast',
    date: '2026-05-11',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/3b/Sydney_%28AU%29%2C_Coast%2C_Australian_Fur_Seals_--_2019_--_3489.jpg/500px-Sydney_%28AU%29%2C_Coast%2C_Australian_Fur_Seals_--_2019_--_3489.jpg',
    fav: false
  },
  {
    title: 'New York City at night',
    asset: 'new-york-night',
    place: 'New York City',
    credit: 'Paulo Barcellos Jr.',
    album: 'Cities',
    date: '2025-03-15',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/22/New_York_City_at_night_HDR.jpg/500px-New_York_City_at_night_HDR.jpg',
    fav: true
  },
  {
    title: 'Northern lights over Mývatn (Iceland)',
    asset: 'myvatn-northern-lights',
    place: 'Iceland',
    credit: 'Giles Laurent',
    album: 'Skies',
    date: '2024-12-14',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/039_Northern_lights_over_M%C3%BDvatn_%28Iceland%29_Photo_by_Giles_Laurent.jpg/500px-039_Northern_lights_over_M%C3%BDvatn_%28Iceland%29_Photo_by_Giles_Laurent.jpg',
    fav: false
  },
  {
    title: 'Human looking at the stars during Perseids with th',
    asset: 'perseids',
    place: 'Under the Perseids',
    credit: 'Giles Laurent',
    album: 'Skies',
    date: '2023-12-14',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/018_Human_looking_at_the_stars_during_Perseids_with_the_Milky_Way_in_the_background_Photo_by_Giles_Laurent.jpg/500px-018_Human_looking_at_the_stars_during_Perseids_with_the_Milky_Way_in_the_background_Photo_by_Giles_Laurent.jpg',
    fav: false
  },
  {
    title: 'Étang de Thau and Sète',
    asset: 'etang-de-thau',
    place: 'Sète, France',
    credit: 'Christian Ferrer',
    album: 'Coast',
    date: '2022-01-10',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4e/%C3%89tang_de_Thau_and_S%C3%A8te.jpg/500px-%C3%89tang_de_Thau_and_S%C3%A8te.jpg',
    fav: true
  },
  {
    title: 'Peterborough (AU), Port Campbell National Park, Worm B',
    asset: 'worm-bay',
    place: 'Victoria, Australia',
    credit: 'Dietmar Rabich',
    album: 'Coast',
    date: '2021-07-20',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/e2/Peterborough_%28AU%29%2C_Port_Campbell_National_Park%2C_Worm_Bay_--_2019_--_0863.jpg/500px-Peterborough_%28AU%29%2C_Port_Campbell_National_Park%2C_Worm_Bay_--_2019_--_0863.jpg',
    fav: false
  },
  {
    title: 'Lac de Montriond',
    asset: 'lac-de-montriond',
    place: 'Haute-Savoie, France',
    credit: 'Krzysztof Golik',
    album: 'Landscapes',
    date: '2020-06-30',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/8/84/Lac_de_Montriond_06.jpg/500px-Lac_de_Montriond_06.jpg',
    fav: false
  },
  {
    title: 'Gaztelugache, Bermeo',
    asset: 'gaztelugatxe',
    place: 'Bermeo, Basque Country',
    credit: 'Diego Delso',
    album: 'Coast',
    date: '2019-08-13',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/6/64/Gaztelugache%2C_Bermeo%2C_Pa%C3%ADs_Vasco%2C_Espa%C3%B1a%2C_2019-08-13%2C_DD_14.jpg/500px-Gaztelugache%2C_Bermeo%2C_Pa%C3%ADs_Vasco%2C_Espa%C3%B1a%2C_2019-08-13%2C_DD_14.jpg',
    fav: false
  },
  {
    title: 'Water reflection of Kinkaku-ji Temple a sunny day, Kyo',
    asset: 'kinkaku-ji',
    place: 'Kyoto, Japan',
    credit: 'Basile Morin',
    album: 'Travel',
    date: '2019-08-13',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/d/de/Water_reflection_of_Kinkaku-ji_Temple_a_sunny_day%2C_Kyoto%2C_Japan.jpg/500px-Water_reflection_of_Kinkaku-ji_Temple_a_sunny_day%2C_Kyoto%2C_Japan.jpg',
    fav: false
  },
  {
    title: 'Sunlight through clouds and view of Ginkaku-ji Temple',
    asset: 'ginkaku-ji',
    place: 'Kyoto, Japan',
    credit: 'Basile Morin',
    album: 'Travel',
    date: '2019-06-11',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/9/99/Sunlight_through_clouds_and_view_of_Ginkaku-ji_Temple_from_above%2C_Kyoto%2C_Japan.jpg/500px-Sunlight_through_clouds_and_view_of_Ginkaku-ji_Temple_from_above%2C_Kyoto%2C_Japan.jpg',
    fav: true
  },
  {
    title: 'Bontecou Lake Milky Way panorama',
    asset: 'bontecou-milky-way',
    place: 'Hudson Valley, New York',
    credit: 'Juliancolton',
    album: 'Skies',
    date: '2018-09-05',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2e/Bontecou_Lake_Milky_Way_panorama.jpg/500px-Bontecou_Lake_Milky_Way_panorama.jpg',
    fav: false
  },
  {
    title: 'Lo sbadiglio',
    asset: 'yawning-cat',
    place: '',
    credit: 'Alberto Peracchio',
    album: 'Wildlife',
    date: '2018-02-25',
    thumb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/41/Lo_sbadiglio.jpg/500px-Lo_sbadiglio.jpg',
    fav: false
  },
  {
    title: 'Dülmen, Börnste, Waldweg',
    asset: 'dulmen-forest',
    place: 'Dülmen, Germany',
    credit: 'Dietmar Rabich',
    album: 'Nature',
    date: '2017-09-19',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ef/D%C3%BClmen%2C_B%C3%B6rnste%2C_Waldweg_--_2015_--_4649.jpg/500px-D%C3%BClmen%2C_B%C3%B6rnste%2C_Waldweg_--_2015_--_4649.jpg',
    fav: true
  },
  {
    title: 'Québec city at night, view from Lévis city',
    asset: 'quebec-night',
    place: 'Québec City, Canada',
    credit: 'Wilfredor',
    album: 'Cities',
    date: '2017-08-26',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/f/f4/Qu%C3%A9bec_city_at_night%2C_view_from_L%C3%A9vis_city.jpg/500px-Qu%C3%A9bec_city_at_night%2C_view_from_L%C3%A9vis_city.jpg',
    fav: false
  },
  {
    title: 'Vulpes lagopus in Iceland',
    asset: 'arctic-fox',
    place: 'Iceland',
    credit: 'Jonathen Pie https://unsplash.com/@r3dmax',
    album: 'Wildlife',
    date: '2017-01-13',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/e/ea/Vulpes_lagopus_in_Iceland.jpg/500px-Vulpes_lagopus_in_Iceland.jpg',
    fav: false
  },
  {
    title: 'Larus occidentalis in flight',
    asset: 'western-gull',
    place: '',
    credit: 'Frank Schulenburg',
    album: 'Wildlife',
    date: '2016-01-25',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ad/Larus_occidentalis_in_flight_%28Bodega_Head%29.jpg/500px-Larus_occidentalis_in_flight_%28Bodega_Head%29.jpg',
    fav: false
  },
  {
    title: 'Afternoon at Tennfjorden, Raftsundet',
    asset: 'tennfjorden',
    place: 'Lofoten, Norway',
    credit: 'Ximonic (Simo Räsänen)',
    album: 'Nature',
    date: '2015-09-21',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/27/Afternoon_at_Tennfjorden%2C_Raftsundet%2C_Hinn%C3%B8ya%2C_Norway%2C_2015_September_%2802%29.jpg/500px-Afternoon_at_Tennfjorden%2C_Raftsundet%2C_Hinn%C3%B8ya%2C_Norway%2C_2015_September_%2802%29.jpg',
    fav: false
  },
  {
    title: 'Hyacinth macaw (Anodorhynchus hyacinthinus) in flight',
    asset: 'hyacinth-macaw',
    place: '',
    credit: 'Charles J. Sharp',
    album: 'Wildlife',
    date: '2015-09-14',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/58/Hyacinth_macaw_%28Anodorhynchus_hyacinthinus%29_in_flight.JPG/500px-Hyacinth_macaw_%28Anodorhynchus_hyacinthinus%29_in_flight.JPG',
    fav: false
  },
  {
    title: 'Piazzetta San Marco Venice',
    asset: 'piazzetta-san-marco',
    place: 'Venice, Italy',
    credit: 'Benh LIEU SONG',
    album: 'Travel',
    date: '2015-07-10',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/48/Piazzetta_San_Marco_Venice_BLS.jpg/500px-Piazzetta_San_Marco_Venice_BLS.jpg',
    fav: false
  },
  {
    title: 'Mountain lake, Mylgval mountain cirque, Western Caucas',
    asset: 'mylgval-mountain-lake',
    place: 'Western Caucasus',
    credit: 'Vyacheslav Argenberg',
    album: 'Landscapes',
    date: '2014-08-02',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/23/Mountain_lake%2C_Mylgval_mountain_cirque%2C_Western_Caucasus.jpg/500px-Mountain_lake%2C_Mylgval_mountain_cirque%2C_Western_Caucasus.jpg',
    fav: true
  },
  {
    title: 'Larus californicus Palo Alto May 2011',
    asset: 'california-gull',
    place: 'Palo Alto, California',
    credit: 'King of Hearts',
    album: 'Wildlife',
    date: '2013-10-27',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Larus_californicus_Palo_Alto_May_2011_001.jpg/500px-Larus_californicus_Palo_Alto_May_2011_001.jpg',
    fav: false
  },
  {
    title: 'The Bridge',
    asset: 'the-bridge',
    place: '',
    credit: 'Frank Schulenburg',
    album: 'Cities',
    date: '2013-08-15',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/0/01/The_Bridge_%28August_2013%29.jpg/500px-The_Bridge_%28August_2013%29.jpg',
    fav: false
  },
  {
    title: 'Panorama Piazza San Marco and Venice on Easter 2013',
    asset: 'venice-panorama',
    place: 'Venice, Italy',
    credit: 'This Photo was taken by Wolfgang Moroder. ',
    album: 'Travel',
    date: '2013-03-31',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b2/Panorama_Piazza_San_Marco_and_Venice_on_Easter_2013.jpg/500px-Panorama_Piazza_San_Marco_and_Venice_on_Easter_2013.jpg',
    fav: false
  },
  {
    title: 'Namib-Naukluft Sand Dunes',
    asset: 'namib-naukluft-dunes',
    place: 'Sossusvlei, Namibia',
    credit: 'Yathin S Krishnappa',
    album: 'Nature',
    date: '2013-02-08',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/8/89/Namib-Naukluft_Sand_Dunes_%282011%29.jpg/500px-Namib-Naukluft_Sand_Dunes_%282011%29.jpg',
    fav: false
  },
  {
    title: 'Canal Grande Chiesa della Salute e Dogana dal ponte de',
    asset: 'grand-canal',
    place: 'Venice, Italy',
    credit: 'This Photo was taken by Wolfgang Moroder. ',
    album: 'Travel',
    date: '2012-12-12',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Canal_Grande_Chiesa_della_Salute_e_Dogana_dal_ponte_dell_Accademia.jpg/500px-Canal_Grande_Chiesa_della_Salute_e_Dogana_dal_ponte_dell_Accademia.jpg',
    fav: false
  },
  {
    title: 'Aurora borealis above Storfjorden and the Lyngen Alps',
    asset: 'storfjorden-aurora',
    place: 'Troms, Norway',
    credit: 'Ximonic (Simo Räsänen)',
    album: 'Skies',
    date: '2012-03-04',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/6/60/Aurora_borealis_above_Storfjorden_and_the_Lyngen_Alps_in_moonlight%2C_2012_March.jpg/500px-Aurora_borealis_above_Storfjorden_and_the_Lyngen_Alps_in_moonlight%2C_2012_March.jpg',
    fav: false
  },
  {
    title: 'Tilisunahütte Panorama',
    asset: 'tilisunahutte',
    place: 'Montafon, Austria',
    credit: 'böhringer friedrich',
    album: 'Landscapes',
    date: '2011-08-01',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/3/36/Tilisunah%C3%BCtte_Panorama.jpg/500px-Tilisunah%C3%BCtte_Panorama.jpg',
    fav: true
  },
  {
    title: 'Sossusvlei sand dunes',
    asset: 'sossusvlei-dunes',
    place: 'Sossusvlei, Namibia',
    credit: 'Winfried Bruenken (Amrum)',
    album: 'Nature',
    date: '2009-12-19',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/c/cd/Sossusvlei_sand_dunes.jpg/500px-Sossusvlei_sand_dunes.jpg',
    fav: false
  },
  {
    title: 'Havelock Island, Sandy lagoon, Andaman Islands',
    asset: 'havelock-lagoon',
    place: 'Havelock Island, Andamans',
    credit: 'Vyacheslav Argenberg',
    album: 'Coast',
    date: '2009-11-25',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/1/19/Havelock_Island%2C_Sandy_lagoon%2C_Andaman_Islands.jpg/500px-Havelock_Island%2C_Sandy_lagoon%2C_Andaman_Islands.jpg',
    fav: false
  },
  {
    title: 'Havelock Island, Mangrove tree on the beach, Andaman I',
    asset: 'havelock-mangrove',
    place: 'Havelock Island, Andamans',
    credit: 'Vyacheslav Argenberg',
    album: 'Coast',
    date: '2009-11-21',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/51/Havelock_Island%2C_Mangrove_tree_on_the_beach%2C_Andaman_Islands.jpg/500px-Havelock_Island%2C_Mangrove_tree_on_the_beach%2C_Andaman_Islands.jpg',
    fav: false
  },
  {
    title: 'Chola Mountain Lake, Nepal',
    asset: 'chola-lake',
    place: 'Solukhumbu, Nepal',
    credit: 'Vyacheslav Argenberg',
    album: 'Landscapes',
    date: '2009-10-18',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5f/Chola_Mountain_Lake%2C_Nepal.jpg/500px-Chola_Mountain_Lake%2C_Nepal.jpg',
    fav: false
  },
  {
    title: 'Mountains in snow, Mountain lake',
    asset: 'snowy-mountain-lake',
    place: 'Solukhumbu, Nepal',
    credit: 'Vyacheslav Argenberg',
    album: 'Landscapes',
    date: '2009-10-18',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Mountains_in_snow%2C_Mountain_lake%2C_Chola_Valley%2C_Nepal%2C_Himalayas.jpg/500px-Mountains_in_snow%2C_Mountain_lake%2C_Chola_Valley%2C_Nepal%2C_Himalayas.jpg',
    fav: false
  },
  {
    title: 'San Francisco with two bridges and the low fog',
    asset: 'san-francisco-fog',
    place: 'San Francisco, California',
    credit: 'Brocken Inaglory',
    album: 'Cities',
    date: '2009-10-15',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4c/San_Francisco_with_two_bridges_and_the_low_fog.jpg/500px-San_Francisco_with_two_bridges_and_the_low_fog.jpg',
    fav: false
  },
  {
    title: 'Golden Gate Bridge at sunset',
    asset: 'golden-gate-sunset',
    place: 'San Francisco, California',
    credit: 'Brocken Inaglory',
    album: 'Cities',
    date: '2009-10-15',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d3/Golden_Gate_Bridge_at_sunset_1.jpg/500px-Golden_Gate_Bridge_at_sunset_1.jpg',
    fav: false
  },
  {
    title: 'Boletus in Finnish forest',
    asset: 'forest-boletus',
    place: 'Finland',
    credit: 'Petritap',
    album: 'Nature',
    date: '2009-09-15',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/59/Boletus_in_Finnish_forest.jpg/500px-Boletus_in_Finnish_forest.jpg',
    fav: false
  },
  SUNFLOWER_PHOTO,
  {
    title: 'New York Midtown Skyline at night',
    asset: 'midtown-skyline',
    place: 'New York City',
    credit: 'Diliff',
    album: 'Cities',
    date: '2008-11-02',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/5/52/New_York_Midtown_Skyline_at_night_-_Jan_2006_edit1.jpg/500px-New_York_Midtown_Skyline_at_night_-_Jan_2006_edit1.jpg',
    fav: false
  },
  {
    title: "Lily Lilium 'Citronella' Flower",
    asset: 'citronella-lily',
    place: '',
    credit: 'Photo by and (c)2007 Derek Ramsey (Ram-Man',
    album: 'Close-ups',
    date: '2007-09-20',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/2/2b/Lily_Lilium_%27Citronella%27_Flower.jpg/500px-Lily_Lilium_%27Citronella%27_Flower.jpg',
    fav: false
  },
  {
    title: 'Lienz',
    asset: 'lienz',
    place: 'Lienz, Austria',
    credit: 'böhringer friedrich',
    album: 'Landscapes',
    date: '2007-09-13',
    thumb: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/76/Lienz_SG8.JPG/500px-Lienz_SG8.JPG',
    fav: false
  },
  {
    title: 'Sossusvlei Dune Namib Desert Namibia Luca Galuzzi 2004',
    asset: 'sossusvlei-dune',
    place: 'Sossusvlei, Namibia',
    credit: 'Luca Galuzzi (Lucag)',
    album: 'Nature',
    date: '2004-07-19',
    thumb:
      'https://upload.wikimedia.org/wikipedia/commons/thumb/4/45/Sossusvlei_Dune_Namib_Desert_Namibia_Luca_Galuzzi_2004.JPG/500px-Sossusvlei_Dune_Namib_Desert_Namibia_Luca_Galuzzi_2004.JPG',
    fav: false
  }
];

const SEED_ASSETS = new Map(PHOTO_SEED_DATA.map(photo => [photo.thumb, photo.asset]));
const THUMB_SIZES = [250, 500, 1280];

/** 用公开地址识别已保存的内置样片。在线照片仍采用共享资源的固定宽度档。 */
export const thumbAt = (thumb: string, want: number): string => {
  const asset = SEED_ASSETS.get(thumb);
  if (asset) return `/assets/photos/${asset}${want <= 500 ? '-thumb' : ''}.webp`;
  const width = THUMB_SIZES.find(size => size >= want) ?? THUMB_SIZES[THUMB_SIZES.length - 1];
  return thumb.replace(/\/\d+px-/, `/${width}px-`);
};

/** `YYYY-MM-DD` 转成当天正午，避免时区把日期推到前一天。 */
export const photoDate = (date: string): Date => new Date(`${date}T12:00:00`);

/** `Monday, 27 July 2026`。 */
export const longDate = (date: string): string => {
  const day = photoDate(date);
  return `${DAYS[day.getDay()]}, ${day.getDate()} ${MONS[day.getMonth()]} ${day.getFullYear()}`;
};

/** 详情页的缩放档位：1 是原始大小。 */
export const ZOOM_STEPS: readonly number[] = [1, 2, 4];

/** 在缩放档位间移动（`direction` 为 1 放大、-1 缩小），到头不再变。 */
export const zoomStep = (current: number, direction: 1 | -1): number => {
  const at = Math.max(0, ZOOM_STEPS.indexOf(current));
  return ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, Math.max(0, at + direction))];
};
