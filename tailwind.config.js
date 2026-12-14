/** Rebuild styles.css after changing classes in index.html:
 *  npx tailwindcss@3 -i tailwind.input.css -o styles.css --minify
 */
module.exports = {
  content: ['./index.html'],
  theme: { extend: {} },
  plugins: [],
};
