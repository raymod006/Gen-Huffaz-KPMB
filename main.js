const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    icon: path.join(__dirname, 'assets/icon.png')
  });

  mainWindow.loadFile('src/index.html');
  
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }
}

// Student data management
const dataPath = path.join(__dirname, 'src/data/students.json');

function ensureDataFile() {
  const dir = path.dirname(dataPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(dataPath)) {
    fs.writeFileSync(dataPath, JSON.stringify([]));
  }
}

function readStudentData() {
  ensureDataFile();
  try {
    const data = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading student data:', error);
    return [];
  }
}

function writeStudentData(data) {
  ensureDataFile();
  try {
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing student data:', error);
  }
}

// Profile data management
const profilePath = path.join(__dirname, 'src/data/user-profile.json');

function ensureProfileFile() {
  const dir = path.dirname(profilePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(profilePath)) {
    const defaultProfile = {
      teacherName: "",
      institution: "Gen-Huffaz KPM Beranang",
      teacherId: "",
      contactInfo: "",
      lastUpdated: ""
    };
    fs.writeFileSync(profilePath, JSON.stringify(defaultProfile, null, 2));
  }
}

function readProfileData() {
  ensureProfileFile();
  try {
    const data = fs.readFileSync(profilePath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error('Error reading profile data:', error);
    return {
      teacherName: "",
      institution: "Gen-Huffaz KPM Beranang",
      teacherId: "",
      contactInfo: "",
      lastUpdated: ""
    };
  }
}

function writeProfileData(data) {
  ensureProfileFile();
  try {
    fs.writeFileSync(profilePath, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Error writing profile data:', error);
  }
}

// IPC Handlers
ipcMain.handle('save-student-progress', (event, progressData) => {
  try {
    const data = readStudentData();
    data.push({
      id: Date.now().toString(),
      ...progressData,
      timestamp: new Date().toISOString()
    });
    writeStudentData(data);
    return { success: true };
  } catch (error) {
    console.error('Error saving student progress:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-student-progress', (event) => {
  try {
    return readStudentData();
  } catch (error) {
    console.error('Error getting student progress:', error);
    return [];
  }
});

ipcMain.handle('search-progress', (event, searchTerm) => {
  try {
    const data = readStudentData();
    const filtered = data.filter(item => 
      item.studentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.surahName.toLowerCase().includes(searchTerm.toLowerCase())
    );
    return filtered;
  } catch (error) {
    console.error('Error searching progress:', error);
    return [];
  }
});

ipcMain.handle('delete-progress', (event, id) => {
  try {
    const data = readStudentData();
    const filtered = data.filter(item => item.id !== id);
    writeStudentData(filtered);
    return { success: true };
  } catch (error) {
    console.error('Error deleting progress:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('delete-student-progress', (event, studentName) => {
  try {
    const data = readStudentData();
    const filteredData = data.filter(item => item.studentName !== studentName);
    writeStudentData(filteredData);
    return { success: true };
  } catch (error) {
    console.error('Error deleting student progress:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('save-profile', (event, profileData) => {
  try {
    writeProfileData(profileData);
    return { success: true };
  } catch (error) {
    console.error('Error saving profile:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('get-profile', (event) => {
  try {
    return readProfileData();
  } catch (error) {
    console.error('Error getting profile:', error);
    return {
      teacherName: "",
      institution: "Gen-Huffaz KPM Beranang",
      teacherId: "",
      contactInfo: "",
      lastUpdated: ""
    };
  }
});

// App event handlers
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});