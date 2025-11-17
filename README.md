# Google Calendar Weekly Screenshot Automation

This project provides a Node.js script using Puppeteer to automate the process of taking weekly screenshots of your Google Calendar. It allows you to specify a start and end week, captures the screenshots, and saves them locally with descriptive filenames.

## Features

- **Automated Navigation**: Automatically navigates to a specific start week in your Google Calendar.
- **Persistent Login**: Saves your Google login session, so you only need to sign in manually on the first run.
- **Custom Viewport**: Sets the browser window size to 1920x1080 for high-resolution, full-week captures.
- **Flexible Date Range**: Use command-line arguments to define the exact start and end week for the screenshot series.
- **Descriptive Filenames**: Screenshots are named with the year and ISO week number (e.g., `capture-2024-W48.png`) for easy sorting and reference.
- **Fast Capture**: Optimized with a minimal delay between screenshots to capture many weeks quickly.

## Prerequisites

- [Node.js](https://nodejs.org/) (v16 or later recommended)
- [npm](https://www.npmjs.com/) (comes with Node.js)

## Installation

1.  **Clone or Download**:
    Get the files into a local directory.

2.  **Navigate to the Project Directory**:
    ```bash
    cd calendar-screenshot
    ```

3.  **Install Dependencies**:
    This will install Puppeteer (for browser automation) and yargs (for command-line arguments).
    ```bash
    npm install puppeteer yargs
    ```

## Usage

1.  **Run the Script with Parameters**:
    Execute the script from the project directory using `node index.js`. You must provide a start and end week.

    ```bash
    node index.js --start YYYY-WW --end YYYY-WW
    ```
    -   `--start` (or `-s`): The starting week in **YYYY-WW** format (e.g., `2024-48`).
    -   `--end` (or `-e`): The ending week in **YYYY-WW** format (e.g., `2026-14`).

    **Example Command:**
    ```bash
    node index.js --start 2024-48 --end 2026-14
    ```

2.  **Initial Login (First Run Only)**:
    -   The first time you run the script, a browser window will open.
    -   You must **manually log in to your Google account** and select your profile if prompted.
    -   Your login session will be saved in a `./user_data` directory, so you won't need to log in again.

3.  **Subsequent Runs**:
    -   After the initial login, the script will automatically use your saved session and proceed to capture the requested weeks.

## Output

All screenshots are saved in the `./screenshots` directory within the project folder.

## Troubleshooting

-   **Script stalls after opening browser**: Ensure you have completed the manual login and profile selection (if it's the first run). If the issue persists, there might be a pop-up or a change in Google Calendar's interface. Check the console output for errors.
-   **`TimeoutError`**: This usually means Puppeteer couldn't find a required element (like the "Next week" button) in time. This can be caused by slow loading or a change in Google Calendar's HTML. You may need to increase the `timeout` values for `waitForSelector` calls in `index.js`.
-   **Invalid Date Format Error**: Make sure your `--start` and `--end` arguments strictly follow the `YYYY-WW` format.