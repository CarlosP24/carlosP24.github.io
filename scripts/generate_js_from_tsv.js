const fs = require('fs');
const path = require('path');

function tsvToJson(tsv) {
  const lines = tsv.trim().split('\n');
  const headers = lines[0].split('\t');
  return lines.slice(1).map(line => {
    const cols = line.split('\t');
    const obj = {};
    headers.forEach((h, i) => obj[h.trim()] = cols[i] ? cols[i].trim().replace(/^"|"$/g, '') : '');
    return obj;
  });
}

// pdf_url and html_url hold bare filenames from files/talks_pdf and files/talks_html;
// full URLs are left untouched
const FILES_URL = 'https://carlosp24.github.io/files';

function resolveTalkFiles(entries) {
  return entries.map(e => {
    if (e.pdf_url && !e.pdf_url.includes('://')) e.pdf_url = `${FILES_URL}/talks_pdf/${e.pdf_url}`;
    if (e.html_url && !e.html_url.includes('://')) e.html_url = `${FILES_URL}/talks_html/${e.html_url}`;
    return e;
  });
}

function writeJsonp(filename, callbackName, data) {
  const js = `${callbackName}(${JSON.stringify({ entries: data }, null, 2)});`;
  fs.writeFileSync(filename, js);
}

// Talks
const talksTsv = fs.readFileSync(path.join(__dirname, '..', 'db', 'talks.tsv'), 'utf8');
const talksData = resolveTalkFiles(tsvToJson(talksTsv));
writeJsonp(path.join(__dirname, '..', 'js', 'talks.js'), 'talksFeed', talksData);

// Outreach
const outreachTsv = fs.readFileSync(path.join(__dirname, '..', 'db', 'outreach.tsv'), 'utf8');
const outreachData = resolveTalkFiles(tsvToJson(outreachTsv));
writeJsonp(path.join(__dirname, '..', 'js', 'outreach.js'), 'outreachFeed', outreachData);

// Awards
const awardsTsv = fs.readFileSync(path.join(__dirname, '..', 'db', 'awards.tsv'), 'utf8');
const awardsData = tsvToJson(awardsTsv);
writeJsonp(path.join(__dirname, '..', 'js', 'awards.js'), 'awardsFeed', awardsData);

// Funding
const fundingTsv = fs.readFileSync(path.join(__dirname, '..', 'db', 'funding.tsv'), 'utf8');
const fundingData = tsvToJson(fundingTsv);
writeJsonp(path.join(__dirname, '..', 'js', 'funding.js'), 'fundingFeed', fundingData);

// Students
const studentsTsv = fs.readFileSync(path.join(__dirname, '..', 'db', 'students.tsv'), 'utf8');
const studentsData = tsvToJson(studentsTsv);
writeJsonp(path.join(__dirname, '..', 'js', 'students.js'), 'studentsFeed', studentsData);

console.log('talks.js, outreach.js, awards.js, funding.js, and students.js generated.');