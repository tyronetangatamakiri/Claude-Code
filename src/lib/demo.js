/**
 * Demo data for running the app without Spotify/Supabase API keys.
 */

const DEMO_ARTISTS = [
  {
    id: 'demo-kendrick',
    name: 'Kendrick Lamar',
    image: null,
    genres: ['hip hop', 'rap'],
    popularity: 92,
  },
  {
    id: 'demo-drake',
    name: 'Drake',
    image: null,
    genres: ['hip hop', 'rap'],
    popularity: 95,
  },
  {
    id: 'demo-taylor',
    name: 'Taylor Swift',
    image: null,
    genres: ['pop', 'country pop'],
    popularity: 98,
  },
  {
    id: 'demo-beyonce',
    name: 'Beyoncé',
    image: null,
    genres: ['r&b', 'pop'],
    popularity: 94,
  },
  {
    id: 'demo-radiohead',
    name: 'Radiohead',
    image: null,
    genres: ['alternative rock', 'art rock'],
    popularity: 80,
  },
  {
    id: 'demo-kanye',
    name: 'Kanye West',
    image: null,
    genres: ['hip hop', 'rap'],
    popularity: 91,
  },
];

function makeSongs(artistId, artistName) {
  const catalogs = {
    'demo-kendrick': [
      'HUMBLE.', 'DNA.', 'Alright', 'Money Trees', 'Swimming Pools',
      'LOVE.', 'Bitch, Don\'t Kill My Vibe', 'Poetic Justice', 'King Kunta',
      'm.A.A.d city', 'Backseat Freestyle', 'The Blacker the Berry',
      'LOYALTY.', 'ELEMENT.', 'i', 'These Walls', 'Rigamortus',
      'Sing About Me', 'FEAR.', 'United in Grief',
    ],
    'demo-drake': [
      'God\'s Plan', 'Hotline Bling', 'One Dance', 'Started From the Bottom',
      'In My Feelings', 'Nice For What', 'Passionfruit', 'Hold On, We\'re Going Home',
      'Headlines', 'Best I Ever Had', 'Take Care', 'Marvins Room',
      'Controlla', 'Too Good', 'Energy', 'Know Yourself',
      'Nonstop', 'Laugh Now Cry Later', 'Rich Flex', 'Jimmy Cooks',
    ],
    'demo-taylor': [
      'Shake It Off', 'Blank Space', 'Love Story', 'Anti-Hero',
      'Bad Blood', 'Style', 'You Belong With Me', 'Cardigan',
      'Cruel Summer', 'Delicate', 'Wildest Dreams', 'All Too Well',
      'Enchanted', 'Lover', '22', 'We Are Never Getting Back Together',
      'Look What You Made Me Do', 'Fortnight', 'Karma', 'Lavender Haze',
    ],
    'demo-beyonce': [
      'Crazy in Love', 'Single Ladies', 'Halo', 'Formation',
      'Love on Top', 'Drunk in Love', 'Irreplaceable', 'Run the World',
      'Freedom', 'Lemonade', 'Break My Soul', 'CUFF IT',
      'ALIEN SUPERSTAR', 'HEATED', 'CHURCH GIRL', 'PURE/HONEY',
      'Pretty Hurts', 'Flawless', 'XO', 'TEXAS HOLD \'EM',
    ],
    'demo-radiohead': [
      'Creep', 'Karma Police', 'Paranoid Android', 'No Surprises',
      'Everything in Its Right Place', 'Idioteque', 'Fake Plastic Trees',
      'Exit Music (For a Film)', 'Street Spirit', 'Lucky',
      'There There', '2 + 2 = 5', 'Reckoner', 'Nude',
      'Burn the Witch', 'Daydreaming', 'Lotus Flower', 'Jigsaw Falling Into Place',
      'All I Need', 'Weird Fishes/Arpeggi',
    ],
    'demo-kanye': [
      'Stronger', 'Gold Digger', 'Heartless', 'Runaway',
      'Power', 'All of the Lights', 'Flashing Lights', 'Love Lockdown',
      'Touch the Sky', 'Jesus Walks', 'Black Skinhead', 'Bound 2',
      'Ultralight Beam', 'Father Stretch My Hands', 'Fade', 'Ghost Town',
      'Through the Wire', 'Devil in a New Dress', 'Blood on the Leaves', 'Off the Grid',
    ],
  };

  const songs = catalogs[artistId] || [
    'Song 1', 'Song 2', 'Song 3', 'Song 4', 'Song 5',
    'Song 6', 'Song 7', 'Song 8', 'Song 9', 'Song 10',
    'Song 11', 'Song 12', 'Song 13', 'Song 14', 'Song 15',
    'Song 16', 'Song 17', 'Song 18', 'Song 19', 'Song 20',
  ];

  return songs.map((name, i) => ({
    id: `${artistId}-track-${i}`,
    name,
    albumName: 'Greatest Hits',
    albumArt: null,
    artistName,
    durationMs: 180000 + Math.floor(Math.random() * 120000),
    previewUrl: null,
    spotifyUrl: null,
  }));
}

export function demoSearchArtists(query) {
  const q = query.toLowerCase();
  return DEMO_ARTISTS.filter(
    (a) => a.name.toLowerCase().includes(q)
  );
}

export function demoGetFullCatalog(artistId) {
  const artist = DEMO_ARTISTS.find((a) => a.id === artistId);
  return makeSongs(artistId, artist?.name || 'Unknown');
}
