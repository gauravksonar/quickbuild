// Your WhatsApp number (91 then 10 digits, no spaces) and the list of designs.
// word: ends the line "Perfect for ..."   line: one sentence about the design
window.SHOP = {
  "whatsapp": "919503107177",
  // Clients shown on the homepage. To add one, copy a whole { ... } block.
  // Only the name shows until you change showWork to true. Do that once the client has agreed.
  //   business: what they do      work: one or two sentences on what you built
  //   image: a wide screenshot, for example "images/clients/name.webp"      link: "https://their-website.com"
  // Leave anything you do not have as "".
  "clients": [
    {
      "name": "Sanket Jadhav",
      "showWork": true,
      "business": "Portfolio website",
      "work": "A personal site for a mechanical and sales engineer in Pune. It opens with a twin screw compressor that turns as you scroll.",
      "image": "images/clients/sanket-jadhav.webp",
      "link": "https://sanketdjadhav.github.io/"
    }
  ],
  "templates": [
    {
      "id": "01-real-estate",
      "name": "Real Estate",
      "word": "estate agencies",
      "designs": [
        {
          "key": "d1",
          "folder": "single-page",
          "brand": "Nivara Homes",
          "line": "A day-to-night city slider and a loan calculator.",
          "colour": "#0F4C55",
          "on": "#FFFFFF"
        },
        {
          "key": "d2",
          "folder": "design-2",
          "brand": "Meridian Homes",
          "line": "A quiet, editorial property studio with a home finder.",
          "colour": "#17233B",
          "on": "#FFFFFF"
        },
        {
          "key": "multi",
          "folder": "multi-page",
          "brand": "Nivara Homes, six pages",
          "line": "Home, properties, detail, services, about and contact.",
          "colour": "#0F4C55",
          "on": "#FFFFFF"
        }
      ]
    },
    {
      "id": "02-restaurant",
      "name": "Restaurant",
      "word": "restaurants",
      "designs": [
        {
          "key": "d1",
          "folder": "single-page",
          "brand": "Tamba Kitchen",
          "line": "A spinning thali you turn to see each dish.",
          "colour": "#0E4A33",
          "on": "#FFFFFF"
        },
        {
          "key": "d2",
          "folder": "design-2",
          "brand": "Saffron Lane",
          "line": "A dark supper room where the menu changes the photo.",
          "colour": "#8E2A16",
          "on": "#FFFFFF"
        }
      ]
    },
    {
      "id": "03-salon-spa",
      "name": "Salon and Spa",
      "word": "salons",
      "designs": [
        {
          "key": "d1",
          "folder": "single-page",
          "brand": "Resham Studio",
          "line": "Flowing hair and a visit builder with a live total.",
          "colour": "#4A1942",
          "on": "#FFFFFF"
        },
        {
          "key": "d2",
          "folder": "design-2",
          "brand": "Noor Atelier",
          "line": "A soft, slow spa site with rituals that glide sideways.",
          "colour": "#7A3B34",
          "on": "#FFFFFF"
        }
      ]
    },
    {
      "id": "04-gym",
      "name": "Gym and Fitness",
      "word": "gyms",
      "designs": [
        {
          "key": "d1",
          "folder": "single-page",
          "brand": "Loha Gym",
          "line": "Load the barbell and watch the weight climb.",
          "colour": "#22386F",
          "on": "#FFFFFF"
        },
        {
          "key": "d2",
          "folder": "design-2",
          "brand": "Volt Athletics",
          "line": "Loud type and a plan finder that takes two taps.",
          "colour": "#D2FF38",
          "on": "#101114"
        }
      ]
    },
    {
      "id": "05-dental-clinic",
      "name": "Dental Clinic",
      "word": "clinics",
      "designs": [
        {
          "key": "d1",
          "folder": "single-page",
          "brand": "Haste Dental",
          "line": "Tap any tooth to see its treatment and price.",
          "colour": "#0B3C5D",
          "on": "#FFFFFF"
        },
        {
          "key": "d2",
          "folder": "design-2",
          "brand": "Clearline Dental",
          "line": "Free times on the first screen and prices in the open.",
          "colour": "#0B5FD6",
          "on": "#FFFFFF"
        }
      ]
    },
    {
      "id": "06-coaching-class",
      "name": "Coaching Class",
      "word": "coaching classes",
      "designs": [
        {
          "key": "d1",
          "folder": "single-page",
          "brand": "Pencil Point Classes",
          "line": "A hand-drawn graph and a playable daily question.",
          "colour": "#FFC21A",
          "on": "#101114"
        },
        {
          "key": "d2",
          "folder": "design-2",
          "brand": "Northstar Academy",
          "line": "Bold blocks and a batch finder for every class.",
          "colour": "#FF5B2E",
          "on": "#101114"
        }
      ]
    },
    {
      "id": "07-travel-agency",
      "name": "Travel Agency",
      "word": "travel companies",
      "designs": [
        {
          "key": "d1",
          "folder": "single-page",
          "brand": "Door Desh Trips",
          "line": "A plane that flies as you scroll, and trips by month.",
          "colour": "#B8325F",
          "on": "#FFFFFF"
        },
        {
          "key": "d2",
          "folder": "design-2",
          "brand": "Far and Slow",
          "line": "Full-screen landscapes you can switch between.",
          "colour": "#12382C",
          "on": "#FFFFFF"
        }
      ]
    },
    {
      "id": "08-interior-design",
      "name": "Interior Design",
      "word": "design studios",
      "designs": [
        {
          "key": "d1",
          "folder": "single-page",
          "brand": "Aangan Interiors",
          "line": "Repaint the room: wall, sofa, floor and lamp.",
          "colour": "#2F4C3A",
          "on": "#FFFFFF"
        },
        {
          "key": "d2",
          "folder": "design-2",
          "brand": "Studio Vasa",
          "line": "Big rooms that slide past, and an honest estimate.",
          "colour": "#1A1917",
          "on": "#FFFFFF"
        }
      ]
    },
    {
      "id": "09-photographer",
      "name": "Photographer",
      "word": "photo studios",
      "designs": [
        {
          "key": "d1",
          "folder": "single-page",
          "brand": "Kshan Studio",
          "line": "A working lens aperture and moving film strips.",
          "colour": "#7A1218",
          "on": "#FFFFFF"
        },
        {
          "key": "d2",
          "folder": "design-2",
          "brand": "North Light",
          "line": "Drifting photographs behind enormous letters.",
          "colour": "#33373D",
          "on": "#FFFFFF"
        }
      ]
    },
    {
      "id": "10-developer-portfolio",
      "name": "Developer Portfolio",
      "word": "portfolios",
      "designs": [
        {
          "key": "d1",
          "folder": "single-page",
          "brand": "Your Name",
          "line": "A desktop with draggable windows and a console.",
          "colour": "#1B1B3A",
          "on": "#FFFFFF"
        },
        {
          "key": "d2",
          "folder": "design-2",
          "brand": "Your Name, dark",
          "line": "A dark grid with projects that stack as you scroll.",
          "colour": "#5BE3A8",
          "on": "#101114"
        },
        {
          "key": "d3",
          "folder": "design-3",
          "brand": "Aarav Mehta",
          "line": "3D cubes that build the name, a portrait and a new shape for every section.",
          "colour": "#4B63FF",
          "on": "#FFFFFF"
        },
        {
          "key": "d4",
          "folder": "design-4",
          "brand": "Isha Rao",
          "line": "Near-black and calm, with a large portrait and projects you can try.",
          "colour": "#8B9AFF",
          "on": "#08090C"
        }
      ]
    }
  ]
};
