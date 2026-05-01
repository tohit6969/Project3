const fs = require('fs');
const CleanCSS = require('clean-css');
const UglifyJS = require('uglify-js');

const cssInput = fs.readFileSync('public/css/styles.css', 'utf8');
const cssOutput = new CleanCSS({}).minify(cssInput);
fs.writeFileSync('public/css/styles.min.css', cssOutput.styles);

const jsInput = fs.readFileSync('public/js/scripts.js', 'utf8');
const jsOutput = UglifyJS.minify(jsInput);
fs.writeFileSync('public/js/scripts.min.js', jsOutput.code);

console.log('CSS and JS minified successfully');