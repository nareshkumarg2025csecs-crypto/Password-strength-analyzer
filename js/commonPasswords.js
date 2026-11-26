/**
 * Common Passwords & Keyboard Walk Dictionary
 * Wyntrix Innovation OPC Private Limited — Password Security Analyzer
 *
 * Contains 550+ high-frequency leaked passwords, default credentials,
 * numeric PINs, common words/names, and keyboard walk sequences.
 * All entries are stored in lowercase for case-insensitive matching.
 */

export const COMMON_PASSWORDS = [
  // Top leaked & classic weak passwords
  '123456', 'password', '12345678', '123456789', '12345', '1234567',
  '1234567890', '1234', 'qwerty', 'abc123', 'password1', '111111',
  '123123', 'admin', 'letmein', 'welcome', 'monkey', 'dragon',
  'baseball', 'football', 'iloveyou', 'trustno1', 'sunshine', 'princess',
  'admin123', 'passw0rd', 'p@ssword', 'p@ssw0rd', 'qwerty123', 'qwertyuiop',
  'solo', 'starwars', 'superman', 'batman', 'shadow', 'master',
  'michael', 'jennifer', 'jordan', 'thomas', 'robert', 'daniel',
  'jessica', 'ashley', 'matthew', 'andrew', 'joshua', 'charlie',
  'anthony', 'william', 'david', 'james', 'joseph', 'charles',
  'christopher', 'amanda', 'melissa', 'nicole', 'stephanie', 'elizabeth',
  'samantha', 'michelle', 'hannah', 'rachel', 'taylor', 'brandon',
  'justin', 'austin', 'tyler', 'kevin', 'brian', 'george',
  'edward', 'richard', 'steven', 'patrick', 'alexander', 'benjamin',
  'samuel', 'jonathan', 'nicholas', 'nathan', 'gabriel', 'oliver',
  'sophia', 'isabella', 'emma', 'olivia', 'mia', 'chloe',

  // Numeric sequences, repeats, and common PINs
  '000000', '222222', '333333', '444444', '555555', '666666',
  '777777', '888888', '999999', '7777777', '88888888', '99999999',
  '00000000', '11111111', '112233', '121212', '131313', '654321',
  '54321', '987654321', '87654321', '7654321', '0987654321', '0123456789',
  '102030', '101010', '202020', '123321', '123654', '147258',
  '147258369', '159357', '2580', '123456a', '1234qwer', '1q2w3e4r',
  '1q2w3e4r5t', '1qaz2wsx', '1qazxsw2', '2wsx3edc', 'qazwsx',
  'qazwsxedc', 'zaq12wsx', 'zaq1xsw2', 'xsw23edc', '1qaz@wsx',

  // Keyboard walks & patterns
  'qwerty1', 'qwerty12', 'qwerty1234', 'qwertz', 'azerty', 'asdfgh',
  'asdfghjkl', 'asdf1234', 'zxcvbn', 'zxcvbnm', 'zxcv1234', 'qweasd',
  'qweasdzxc', 'poiuytrewq', 'lkjhgfdsa', 'mnbvcxz', 'qazqaz', 'wsxedc',
  'rfvtgb', 'yhnujm', '123qwe', '123qweasd', 'qwe123', 'asd123',
  'zxc123', 'qwer1234', 'asdf123', 'abcd1234', 'abcdef', 'abcdefg',
  'abcdefgh', 'a1b2c3', 'a1b2c3d4', 'aa123456', 'aaa111', 'qqww1122',

  // Corporate, IT, default & system credentials
  'administrator', 'root', 'toor', 'guest', 'user', 'user123',
  'test', 'test123', 'testing', 'demo', 'demo123', 'changeme',
  'changeit', 'default', 'oracle', 'postgres', 'mysql', 'apache',
  'cisco', 'ubnt', 'raspberry', 'ubuntu', 'debian', 'centos',
  'redhat', 'vmware', 'docker', 'kubernetes', 'jenkins', 'gitlab',
  'github', 'bitbucket', 'grafana', 'kibana', 'elastic', 'splunk',
  'ansible', 'terraform', 'support', 'service', 'manager', 'operator',
  'supervisor', 'staff', 'office', 'company', 'enterprise', 'corporate',
  'internal', 'intranet', 'extranet', 'portal', 'server', 'network',
  'firewall', 'router', 'switch', 'wireless', 'wifi1234', 'internet',
  'backup', 'database', 'system', 'sysadmin', 'devops', 'secops',
  'infosec', 'cyber', 'cybersecurity', 'security', 'secure', 'private',
  'public', 'secret', 'secret123', 'topsecret', 'confidential', 'access',
  'login', 'signin', 'account', 'billing', 'finance', 'payroll',
  'hradmin', 'helpdesk', 'desk123', 'printer', 'scanner', 'camera',

  // Variations of "password" and "welcome"
  'password12', 'password123', 'password1234', 'password!', 'password@1',
  'password@123', 'pass123', 'pass1234', 'pass@123', 'passwort',
  'parola', 'contraseña', 'motdepasse', 'senhaforte', 'welcome1',
  'welcome123', 'welcome@123', 'welcome!', 'admin@123', 'admin1234',
  'admin@2024', 'admin@2025', 'admin@2026', 'root123', 'root@123',
  'letmein1', 'letmein123', 'qwerty@123', 'iloveyou1', 'iloveyou123',

  // Seasons, months, days, and common temporal words
  'spring', 'summer', 'autumn', 'winter', 'january', 'february',
  'march', 'april', 'june', 'july', 'august', 'september',
  'october', 'november', 'december', 'monday', 'tuesday', 'wednesday',
  'thursday', 'friday', 'saturday', 'sunday', 'holiday', 'christmas',
  'newyear', 'birthday', 'weekend', 'morning', 'evening', 'midnight',
  'summer2023', 'summer2024', 'summer2025', 'winter2024', 'winter2025',
  'spring2024', 'spring2025', 'autumn2024', 'welcome2024', 'welcome2025',
  'welcome2026', 'password2024', 'password2025', 'password2026',

  // Common nouns, animals, colors, objects
  'freedom', 'forever', 'angel', 'angels', 'cookie', 'coffee',
  'chocolate', 'diamond', 'emerald', 'sapphire', 'silver', 'golden',
  'platinum', 'orange', 'purple', 'violet', 'indigo', 'crimson',
  'scarlet', 'yellow', 'green', 'black', 'white', 'blue',
  'tiger', 'tigers', 'eagle', 'eagles', 'falcon', 'hawk',
  'lion', 'panther', 'jaguar', 'wolf', 'wolves', 'bear',
  'dolphin', 'whale', 'shark', 'cobra', 'viper', 'phoenix',
  'unicorn', 'pegasus', 'butterflies', 'butterfly', 'flower', 'flowers',
  'rose', 'roses', 'jasmine', 'orchid', 'lotus', 'lily',
  'mountain', 'ocean', 'river', 'forest', 'desert', 'valley',
  'thunder', 'lightning', 'storm', 'hurricane', 'tornado', 'blizzard',
  'sunrise', 'sunset', 'moonlight', 'starlight', 'galaxy', 'universe',
  'planet', 'jupiter', 'saturn', 'mercury', 'neptune', 'pluto',

  // Sports, hobbies, music, gaming
  'soccer', 'cricket', 'tennis', 'hockey', 'basketball', 'volleyball',
  'golf', 'boxing', 'karate', 'chelsea', 'arsenal', 'liverpool',
  'barcelona', 'madrid', 'yankees', 'lakers', 'cowboys', 'steelers',
  'guitar', 'piano', 'drums', 'music', 'rocknroll', 'metallica',
  'nirvana', 'beatles', 'coldplay', 'eminem', 'mozart', 'beethoven',
  'gaming', 'gamer', 'gamer123', 'player', 'player1', 'player123',
  'minecraft', 'fortnite', 'valorant', 'pokemon', 'pikachu', 'zelda',
  'mario', 'sonic', 'halo', 'assassin', 'matrix', 'avatar',
  'naruto', 'goku', 'marvel', 'avengers', 'ironman', 'spiderman',

  // Cars & tech brands
  'ferrari', 'porsche', 'mustang', 'camaro', 'corvette', 'bmw',
  'mercedes', 'audi', 'toyota', 'honda', 'nissan', 'subaru',
  'harley', 'yamaha', 'ducati', 'tesla', 'apple', 'iphone',
  'samsung', 'google', 'microsoft', 'windows', 'macbook', 'android',
  'linux', 'python', 'java', 'javascript', 'react', 'angular',

  // Common phrases & expressions
  'whatever', 'nothing', 'anything', 'something', 'everything', 'nobody',
  'somebody', 'someone', 'everyone', 'forever1', 'believe', 'dreamer',
  'miracle', 'destiny', 'serenity', 'harmony', 'justice', 'victory',
  'champion', 'warrior', 'guardian', 'knight', 'paladin', 'ranger',
  'hunter', 'sniper', 'ghost', 'phantom', 'specter', 'ninja',
  'samurai', 'viking', 'spartan', 'titan', 'legend', 'hero',
  'genius', 'wizard', 'hacker', 'cracker', 'cipher', 'enigma',

  // Indian & global common names/words often found in breach corpuses
  'india', 'india123', 'bharat', 'bangalore', 'bengaluru', 'mumbai',
  'delhi', 'chennai', 'hyderabad', 'pune', 'kolkata', 'jaipur',
  'rahul', 'rohit', 'amit', 'ankit', 'arjun', 'karan',
  'vikram', 'suresh', 'ramesh', 'mahesh', 'ganesh', 'rajesh',
  'naresh', 'priya', 'pooja', 'neha', 'sneha', 'anjali',
  'kavya', 'divya', 'shreya', 'krishna', 'shiva', 'lakshmi',
  'hanuman', 'ganpati', 'namaste', 'omnamah', 'shanti', 'anand',
  'london', 'paris', 'tokyo', 'newyork', 'dubai', 'singapore',
  'toronto', 'sydney', 'berlin', 'chicago', 'boston', 'seattle',

  // Short filler & keyboard mash patterns
  'asdf', 'qwer', 'zxcv', 'wasd', 'hjkl', 'uiop',
  'qwertyui', 'asdfghj', '12345a', 'abcd', 'abcde', 'test1',
  'admin1', 'user1', 'guest1', 'root1', 'pass1', 'temp123',
  'temp1234', 'temporary', 'reset123', 'newpass', 'newpassword', 'oldpassword',
  'mypassword', 'mypass123', 'iloveme', 'love123', 'lovely', 'sweetheart',
  'babygirl', 'handsome', 'beautiful', 'gorgeous', 'amazing', 'awesome',
  'wonderful', 'fantastic', 'excellent', 'perfect', 'special', 'blessed',
  'happy', 'happy123', 'smile', 'smile123', 'lucky', 'lucky123',
  'money', 'money123', 'dollar', 'million', 'billion', 'success',
  'winner', 'loser', 'trouble', 'danger', 'warning', 'alert',
  'london1', 'dragon1', 'monkey1', 'shadow1', 'master1', 'michael1',
  'baseball1', 'football1', 'sunshine1', 'princess1', 'charlie1', 'buster',
  'buster1', 'bailey', 'pepper', 'ginger', 'sparky', 'bandit',
  'scooter', 'maverick', 'thunder1', 'freedom1', 'cookie1', 'coffee1',
  'chocolate1', 'matrix1', 'batman1', 'superman1', 'starwars1', 'pokemon1',
  'chelsea1', 'arsenal1', 'liverpool1', 'ferrari1', 'porsche1', 'mustang1',
  'apple123', 'google123', 'windows1', 'samsung1', 'android1', 'internet1',
  'computer', 'laptop', 'desktop', 'keyboard', 'monitor', 'mouse',
  'software', 'hardware', 'program', 'developer', 'engineer', 'analyst',
  'student', 'college', 'school', 'university', 'library', 'academy',
  'hospital', 'doctor', 'medical', 'health', 'fitness', 'workout',
  'travel', 'journey', 'vacation', 'paradise', 'island', 'beach',
  'camera1', 'picture', 'photo', 'video', 'cinema', 'movie',
  'silver1', 'golden1', 'diamond1', 'purple1', 'orange1', 'emerald1',
  'winter1', 'summer1', 'spring1', 'autumn1', 'january1', 'december1',
  '2020', '2021', '2022', '2023', '2024', '2025',
  '2026', '1990', '1995', '1998', '1999', '2000',
  '0000', '1111', '2222', '3333', '4444', '5555',
  '6666', '7777', '8888', '9999', '1212', '1313',
  '123456789a', 'a1234567', 'a12345678', 'pass12345', 'qwerty12345', 'admin12345',
  'welcome12', 'letmein2', 'password0', 'password01', 'p@55w0rd', 'pa$$word',
  'pa$$w0rd', 'wyntrix', 'wyntrix123', 'wyntrix@123', 'wyntrix@2026'
];

export const COMMON_PASSWORD_SET = new Set(COMMON_PASSWORDS);

/**
 * Keyboard walk sequences (minimum 4 chars) checked forward and backward.
 */
export const KEYBOARD_WALKS = [
  '1234567890',
  '0123456789',
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  'qwertzuiop',
  'azertyuiop',
  '1qaz2wsx3edc4rfv5tgb6yhn7ujm8ik,9ol.0p;/',
  'qazwsxedcrfvtgbyhnujmikolp',
  '1q2w3e4r5t6y7u8i9o0p',
  '!qaz@wsx#edc$rfv%tgb',
  'zaq12wsxcde34rfvbgt56yhnmju78ik',
  '1qazxsw23edcvfr45tgbnhy67ujm',
  'qweasdzxc',
  'wasd'
];
