const puppeteer = require('puppeteer');
const fs = require('fs');
const yargs = require('yargs/yargs');
const { hideBin } = require('yargs/helpers');

// Helper function to get the date of the first day of a given ISO week.
function getDateOfWeek(year, week) {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const isoWeekStart = simple;
  if (dow <= 4)
    isoWeekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else
    isoWeekStart.setDate(simple.getDate() + 8 - simple.getDay());
  return isoWeekStart;
}

// Helper function to get ISO week number
function getWeekNumber(d) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  var yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  var weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return [d.getUTCFullYear(), weekNo];
}

(async () => {
  // 0. PARSE ARGUMENTS
  const argv = yargs(hideBin(process.argv))
    .option('start', {
      alias: 's',
      description: 'Start week in YYYY-WW format (e.g., 2024-48)',
      type: 'string',
      demandOption: true
    })
    .option('end', {
      alias: 'e',
      description: 'End week in YYYY-WW format (e.g., 2026-14)',
      type: 'string',
      demandOption: true
    })
    .check((argv) => {
      const weekRegex = /^\d{4}-\d{1,2}$/;
      if (!weekRegex.test(argv.start)) {
        throw new Error('Invalid start week format. Please use YYYY-WW.');
      }
      if (!weekRegex.test(argv.end)) {
        throw new Error('Invalid end week format. Please use YYYY-WW.');
      }
      return true;
    })
    .argv;

  const [startYear, startWeek] = argv.start.split('-').map(Number);
  const [endYear, endWeek] = argv.end.split('-').map(Number);

  const startDate = getDateOfWeek(startYear, startWeek);
  const endDate = getDateOfWeek(endYear, endWeek);

  if (startDate > endDate) {
    console.error('Error: The start date cannot be after the end date.');
    process.exit(1);
  }

  const totalWeeks = Math.round((endDate - startDate) / (7 * 24 * 60 * 60 * 1000)) + 1;
  let currentDate = new Date(startDate);

  // 1. SETUP
  const userDataDir = './user_data';
  if (!fs.existsSync(userDataDir)){
      fs.mkdirSync(userDataDir);
  }
  const browser = await puppeteer.launch({ headless: false, userDataDir: userDataDir });
  const page = await browser.newPage();
  await page.setViewport({ width: 1920, height: 1080 });

  // Create screenshots directory
  const dir = './screenshots';
  if (!fs.existsSync(dir)){
      fs.mkdirSync(dir);
  }

  // 2. NAVIGATION & VERIFICATION
  const startUrl = `https://calendar.google.com/calendar/r/week/${startDate.getFullYear()}/${startDate.getMonth() + 1}/${startDate.getDate()}`;
  
  console.log(`Navigating to Google Calendar, starting at ${argv.start}...`);
  await page.goto(startUrl, { waitUntil: 'networkidle2' });

  try {
    await page.waitForSelector('button[aria-label="Next week"]', { timeout: 30000 });
    console.log(`Calendar loaded successfully. Preparing to capture ${totalWeeks} weeks from ${argv.start} to ${argv.end}.`);
  } catch (error) {
    console.error('Error: The calendar interface did not load within 30 seconds.');
    await browser.close();
    return;
  }

  // 3. SCREENSHOT LOOP
  for (let i = 0; i < totalWeeks; i++) {
    try {
      await new Promise(resolve => setTimeout(resolve, 500)); 

      const [year, weekNum] = getWeekNumber(currentDate);
      const filenameDate = `${year}-W${String(weekNum).padStart(2, '0')}`;
      
      console.log(`Capturing screenshot for week ${i + 1}/${totalWeeks} (${filenameDate})...`);
      await page.screenshot({ path: `screenshots/capture-${filenameDate}.png` });

      if (i < totalWeeks - 1) {
        await page.click('button[aria-label="Next week"]');
        currentDate.setDate(currentDate.getDate() + 7);
      }
    } catch (e) {
      console.error(`Failed to process week ${i + 1}. Error: ${e.message}`);
    }
  }

  // 4. CLEANUP
  console.log(`All ${totalWeeks} screenshots have been taken.`);
  await browser.close();
})();