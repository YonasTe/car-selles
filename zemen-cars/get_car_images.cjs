const https = require('https');

const cars = [
  "Toyota Corolla Altis 2021",
  "Toyota Camry 2018",
  "Toyota RAV4 2022",
  "Hyundai Tucson 2021",
  "Kia Sportage 2022",
  "Volvo XC90 2023",
  "Mercedes-Benz C300 2019",
  "Volkswagen Tiguan 2021",
  "Suzuki Vitara 2020",
  "Honda CR-V 2020",
  "Ford Ranger 2021",
  "Isuzu D-Max 2021",
  "BMW X5 2022",
  "Tesla Model Y 2023",
  "Chery Tiggo 8 2023",
  "Chery Tiggo 7 2023"
];

async function getImageUrl(query) {
  const url = `https://en.wikipedia.org/w/api.php?action=query&prop=pageimages&format=json&piprop=original&titles=${encodeURIComponent(query)}`;
  
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          const pages = parsed.query.pages;
          const firstPage = Object.values(pages)[0];
          if (firstPage && firstPage.original && firstPage.original.source) {
            resolve(firstPage.original.source);
          } else {
            resolve(null);
          }
        } catch (e) {
          resolve(null);
        }
      });
    }).on('error', () => resolve(null));
  });
}

async function searchWiki(query) {
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&utf8=&format=json`;
    return new Promise((resolve) => {
        https.get(url, (res) => {
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => {
                try {
                    const parsed = JSON.parse(data);
                    if (parsed.query && parsed.query.search && parsed.query.search.length > 0) {
                        resolve(parsed.query.search[0].title);
                    } else {
                        resolve(null);
                    }
                } catch(e) {
                    resolve(null);
                }
            })
        }).on('error', () => resolve(null));
    });
}

async function main() {
  for (const car of cars) {
    let title = await searchWiki(car);
    if (!title) {
        // try less specific
        title = await searchWiki(car.split(' ').slice(0, 2).join(' '));
    }
    if (title) {
        let imgUrl = await getImageUrl(title);
        console.log(`Car: ${car} -> Title: ${title} -> Img: ${imgUrl}`);
    } else {
        console.log(`Car: ${car} -> Not found`);
    }
  }
}

main();
