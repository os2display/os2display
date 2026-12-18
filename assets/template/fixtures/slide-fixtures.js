import dayjs from "dayjs";

const slideFixtures = [
  {
    id: "book-review-0",
    templateData: {
      id: "01FP2SME0ENTXWF362XHM6Z1B4",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/author.jpg",
        },
      },
      "/v1/media/00000000000000000000000002": {
        assets: {
          uri: "/fixtures/template/images/vertical.jpg",
        },
      },
    },
    content: {
      duration: 5000,
      bookText:
        "<h1>I bølgen blå</h1><p><strong>Af Hval Ocean</strong><p/><p><br/>The printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged.</p>",
      authorText: "Hval Ocean",
      authorImage: ["/v1/media/00000000000000000000000001"],
      bookImage: ["/v1/media/00000000000000000000000002"],
    },
  },
  {
    id: "brnd-sportcenter-today",
    templateData: {
      id: "01K8TNT13XVCYYPXBJBBJVFENS",
    },
    type: "brnd",
    themeFile: null,
    feedData: {
      bookings: [
        {
          bookingcode: "BKN-389928",
          remarks: "",
          startTime: dayjs().subtract(30, "minutes").unix(),
          endTime: dayjs().add(2, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Svømmehal",
          facility: "Svømmehal",
          activity: "Svømning",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Humlehøj-Hallerne",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-363980",
          remarks: "",
          startTime: dayjs().add(1, "hour").add(30, "minutes").unix(),
          endTime: dayjs().add(2, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Svømmehal",
          facility: "Svømmehal",
          activity: "Svømning",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Offentlig svømning",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-389984",
          remarks: "Ekstratræning",
          startTime: dayjs().add(2, "hour").unix(),
          endTime: dayjs().add(3, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Hal 1",
          facility: "Hal 1",
          activity: "Fodbold",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Dybbøl Fodbold Boys",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-364281",
          remarks: "",
          startTime: dayjs().add(3, "hour").add(15, "minutes").unix(),
          endTime: dayjs().add(4, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Motionsrum",
          facility: "Motionsrum",
          activity: "Styrketræning",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Aahoo",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-355806",
          remarks: "",
          startTime: dayjs().add(1, "hour").add(15, "minutes").unix(),
          endTime: dayjs().add(2, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Spring- og klatrecenter",
          facility: "Klatrevæg",
          activity: "Klatring",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Sønderborg Klatreklub",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-306748",
          remarks: "",
          startTime: dayjs().add(5, "hour").unix(),
          endTime: dayjs().add(8, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Spring- og klatrecenter",
          facility: "Klatrevæg",
          activity: "Klatring",
          status: "Aflyst",
          checkIn: false,
          bookingBy: "Sønderborg Klatreklub",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-395955",
          remarks: "Bestyrelsesmøde",
          startTime: dayjs().add(3, "hour").add(15, "minutes").unix(),
          endTime: dayjs().add(4, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Mødelokaler",
          facility: "Mødelokale 1",
          activity: "Møder",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Kultur, Idræt og Fritid",
          changingRooms: "",
        },
      ],
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/centerhallen.png",
        },
      },
    },
    content: {
      duration: 5000,
      layout: "sportcenter-today",
      title: "Aktiviteter i dag",
      mediaContain: false,
      image: ["/v1/media/00000000000000000000000001"],
      fontSize: "font-size-xl",
    },
  },
  {
    id: "brnd-idraetsanlaeg",
    templateData: {
      id: "01K8TNT13XVCYYPXBJBBJVFENS",
    },
    type: "brnd",
    themeFile: null,
    feedData: {
      bookings: [
        {
          bookingcode: "BKN-389928",
          remarks: "",
          startTime: dayjs().subtract(30, "minutes").unix(),
          endTime: dayjs().add(2, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Svømmehal",
          facility: "Svømmehal",
          activity: "Svømning",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Humlehøj-Hallerne",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-363980",
          remarks: "",
          startTime: dayjs().add(1, "hour").add(30, "minutes").unix(),
          endTime: dayjs().add(2, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Svømmehal",
          facility: "Svømmehal",
          activity: "Svømning",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Offentlig svømning",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-389984",
          remarks: "Ekstratræning",
          startTime: dayjs().add(2, "hour").unix(),
          endTime: dayjs().add(3, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Hal 1",
          facility: "Hal 1",
          activity: "Fodbold",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Dybbøl Fodbold Boys",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-364281",
          remarks: "",
          startTime: dayjs().add(3, "hour").add(15, "minutes").unix(),
          endTime: dayjs().add(4, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Motionsrum",
          facility: "Motionsrum",
          activity: "Styrketræning",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Aahoo",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-355806",
          remarks: "",
          startTime: dayjs().add(1, "hour").add(15, "minutes").unix(),
          endTime: dayjs().add(2, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Spring- og klatrecenter",
          facility: "Klatrevæg",
          activity: "Klatring",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Sønderborg Klatreklub",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-306748",
          remarks: "",
          startTime: dayjs().add(5, "hour").unix(),
          endTime: dayjs().add(8, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Spring- og klatrecenter",
          facility: "Klatrevæg",
          activity: "Klatring",
          status: "Aflyst",
          checkIn: false,
          bookingBy: "Sønderborg Klatreklub",
          changingRooms: "",
        },
        {
          bookingcode: "BKN-395955",
          remarks: "Bestyrelsesmøde",
          startTime: dayjs().add(3, "hour").add(15, "minutes").unix(),
          endTime: dayjs().add(4, "hour").unix(),
          complex: "Humlehøj Hallen",
          area: "Mødelokaler",
          facility: "Mødelokale 1",
          activity: "Møder",
          status: "Tildelt tid",
          checkIn: false,
          bookingBy: "Kultur, Idræt og Fritid",
          changingRooms: "",
        },
      ],
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/centerhallen.png",
        },
      },
    },
    content: {
      duration: 5000,
      layout: "idraetsanlaeg",
      title: "Idrætsanlæg - Dagsprogram",
      mediaContain: false,
      image: ["/v1/media/00000000000000000000000001"],
      fontSize: "font-size-xl",
    },
  },
  {
    id: "calendar-0-multiple-days",
    templateData: {
      id: "01FRJPF4XATRN8PBZ35XN84PS6",
    },
    themeFile: null,
    feedData: [
      {
        id: "uniqueEventMinusTwo",
        title: "Cake is in the past",
        startTime: dayjs().subtract(30, "minutes").unix(),
        endTime: dayjs().subtract(15, "minutes").unix(),
        resourceTitle: "Det fulde rum",
        resourceId: "MUendelig",
      },
      {
        id: "uniqueEventMinusOne",
        title: "Cake is gone",
        startTime: dayjs().subtract(30, "minutes").unix(),
        endTime: dayjs().add(2, "hour").unix(),
        resourceTitle: "Det fulde rum",
        resourceId: "MUendelig",
      },
      {
        id: "uniqueEvent0",
        title: "Cake is a lie",
        startTime: dayjs()
          .subtract(1, "day")
          .add(1, "hour")
          .add(30, "minutes")
          .unix(),
        endTime: dayjs().add(2, "hour").unix(),
        resourceTitle: "Det tomme rum",
        resourceId: "M0",
      },
      {
        id: "uniqueEvent1",
        title:
          "Dette er en meget lang titel som bliver på en linje og dotter ud",
        startTime: dayjs().add(1, "hour").add(30, "minutes").unix(),
        endTime: dayjs().add(2, "hour").unix(),
        resourceTitle:
          "Dette er en meget lang ressource titel som bliver på en linje og dotter ud",
        resourceId: "M1",
      },
      {
        id: "uniqueEvent2",
        //        title: "Cookies",
        startTime: dayjs().add(2, "hour").unix(),
        endTime: dayjs().add(3, "hour").unix(),
        resourceTitle: "Det andet rum",
        resourceId: "M2",
      },
      {
        id: "uniqueEvent3",
        title: "Coffee",
        startTime: dayjs().add(3, "hour").add(15, "minutes").unix(),
        endTime: dayjs().add(4, "hour").unix(),
        resourceTitle: "Det tredje rum",
        resourceId: "M3",
      },
      {
        id: "uniqueEvent4",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent5",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent6",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent7",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent8",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent9",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent10",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent11",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent12",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent13",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent14",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent15",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent16",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent17",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent18",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent19",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent20",
        title: "Tea",
        startTime: dayjs().add(1, "hour").add(1, "day").unix(),
        endTime: dayjs().add(2, "hour").add(1, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent21",
        title: "Tea",
        startTime: dayjs().add(3, "hour").add(3, "day").unix(),
        endTime: dayjs().add(4, "hour").add(3, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent22",
        title: "Tea",
        startTime: dayjs().add(2, "hour").add(6, "day").unix(),
        endTime: dayjs().add(3, "hour").add(6, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent23",
        title: "Tea",
        startTime: dayjs().add(2, "hour").add(8, "day").unix(),
        endTime: dayjs().add(3, "hour").add(8, "day").unix(),
        resourceTitle: "Test",
        resourceId: "M5",
      },
      {
        id: "uniqueEvent24",
        title: "Tea",
        startTime: dayjs().add(2, "hour").add(8, "day").unix(),
        endTime: dayjs().add(3, "hour").add(8, "day").unix(),
        resourceTitle: "Test",
        resourceId: "M5",
      },
      {
        id: "uniqueEvent25",
        title: "Tea",
        startTime: dayjs().add(2, "hour").add(8, "day").unix(),
        endTime: dayjs().add(3, "hour").add(8, "day").unix(),
        resourceTitle: "Test",
        resourceId: "M5",
      },
    ],
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      duration: 5000,
      // Options: multiple|multipleDays|single
      layout: "multipleDays",
      hasDateAndTime: true,
      title: "Kalender",
      subTitle: "Underoverskrift",
      resourceAvailableText: "Lokalet er frit.",
      displayHeaders: true,
      resourceUnavailableText: "Det er optaget",
      image: [],
      footerText: "Se mere på localhost/events",
      fontSize: "font-size-m",
    },
  },
  {
    id: "calendar-1-multiple-days",
    templateData: {
      id: "01FRJPF4XATRN8PBZ35XN84PS6",
    },
    themeFile: null,
    feedData: [],
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      duration: 5000,
      // Options: multiple|multipleDays|single
      layout: "multipleDays",
      hasDateAndTime: false,
      title: "Kalender",
      subTitle: "Underoverskrift",
      displayHeaders: false,
      image: ["/v1/media/00000000000000000000000001"],
      fontSize: "font-size-xl",
    },
  },
  {
    id: "calendar-0-multiple",
    templateData: {
      id: "01FRJPF4XATRN8PBZ35XN84PS6",
    },
    themeFile: null,
    feedData: [
      {
        id: "uniqueEventMinusTwo",
        title: "Cake is in the past",
        startTime: dayjs().subtract(30, "minutes").unix(),
        endTime: dayjs().subtract(15, "minutes").unix(),
        resourceTitle: "Det fulde rum",
        resourceId: "MUendelig",
      },
      {
        id: "uniqueEventMinusOne",
        title: "Cake is gone",
        startTime: dayjs().subtract(30, "minutes").unix(),
        endTime: dayjs().add(2, "hour").unix(),
        resourceTitle: "Det fulde rum",
        resourceId: "MUendelig",
      },
      {
        id: "uniqueEvent0",
        title: "Cake is a lie",
        startTime: dayjs()
          .subtract(1, "day")
          .add(1, "hour")
          .add(30, "minutes")
          .unix(),
        endTime: dayjs().add(2, "hour").unix(),
        resourceTitle: "Det tomme rum",
        resourceId: "M0",
      },
      {
        id: "uniqueEvent1",
        title: "Cake",
        startTime: dayjs().add(1, "hour").add(30, "minutes").unix(),
        endTime: dayjs().add(2, "hour").unix(),
        resourceTitle: "Det første rum",
        resourceId: "M1",
      },
      {
        id: "uniqueEvent2",
        //        title: "Cookies",
        startTime: dayjs().add(2, "hour").unix(),
        endTime: dayjs().add(3, "hour").unix(),
        resourceTitle: "Det andet rum",
        resourceId: "M2",
      },
      {
        id: "uniqueEvent3",
        title: "Coffee",
        startTime: dayjs().add(3, "hour").add(15, "minutes").unix(),
        endTime: dayjs().add(4, "hour").unix(),
        resourceTitle: "Det tredje rum",
        resourceId: "M3",
      },
      {
        id: "uniqueEvent4",
        title: "Tea",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent41",
        title: "Test",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "Room",
      },
      {
        id: "uniqueEvent42",
        title: "Test 2",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "Room",
      },
      {
        id: "uniqueEvent43",
        title: "Test 3",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "Room",
      },
      {
        id: "uniqueEvent44",
        title: "Test 4",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "Room",
      },
      {
        id: "uniqueEvent45",
        title: "Test 5",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "Room",
      },
      {
        id: "uniqueEvent46",
        title: "Test 6",
        startTime: dayjs().add(5, "hour").unix(),
        endTime: dayjs().add(8, "hour").unix(),
        resourceTitle: null,
        resourceId: "Room",
      },
      {
        id: "uniqueEvent5",
        title: "Tea Tomorrow",
        startTime: dayjs().add(1, "hour").add(1, "day").unix(),
        endTime: dayjs().add(2, "hour").add(1, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent6",
        title: "Tea Later",
        startTime: dayjs().add(3, "hour").add(3, "day").unix(),
        endTime: dayjs().add(4, "hour").add(3, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent7",
        title: "Tea Later again",
        startTime: dayjs().add(2, "hour").add(6, "day").unix(),
        endTime: dayjs().add(3, "hour").add(6, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
    ],
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      headerOrder: "whatwherewhen",
      duration: 5000,
      layout: "multiple",
      hasDateAndTime: true,
      title: "Møder i dag på Bautavej",
      subTitle: "Underoverskrift",
      resourceAvailableText: "Lokalet er frit.",
      displayHeaders: true,
      resourceUnavailableText: "Det er optaget",
      footerText: "Se mere på localhost/events",
      dateAsBox: false,
      hideGrid: true,
      fontSize: "font-size-xl",
    },
  },
  {
    id: "calendar-1-multiple",
    templateData: {
      id: "01FRJPF4XATRN8PBZ35XN84PS6",
    },
    themeFile: null,
    feedData: [],
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      image: ["/v1/media/00000000000000000000000001"],
      duration: 5000,
      layout: "multiple",
      hasDateAndTime: true,
      displayHeaders: true,
      hideGrid: false,
      fontSize: "font-size-xs",
    },
  },
  {
    id: "calendar-2-multiple",
    templateData: {
      id: "01FRJPF4XATRN8PBZ35XN84PS6",
    },
    themeFile: null,
    feedData: [],
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      image: ["/v1/media/00000000000000000000000001"],
      duration: 5000,
      layout: "multiple",
      hasDateAndTime: false,
      displayHeaders: true,
      hideGrid: false,
      fontSize: "font-size-xs",
    },
  },
  {
    id: "calendar-0-single",
    templateData: {
      id: "01FRJPF4XATRN8PBZ35XN84PS6",
    },
    themeFile: null,
    feedData: [
      {
        id: "uniqueEvent0",
        title: "Cake is a lie",
        startTime: dayjs()
          .subtract(1, "day")
          .add(1, "hour")
          .add(30, "minutes")
          .unix(),
        endTime: dayjs().add(2, "hour").unix(),
        resourceTitle: "Det tomme rum",
        resourceId: "M0",
      },
      {
        id: "uniqueEvent1",
        title: "Cake",
        startTime: dayjs().add(1, "hour").add(30, "minutes").unix(),
        endTime: dayjs().add(2, "hour").unix(),
        resourceTitle: "Det første rum",
        resourceId: "M1",
      },
      {
        id: "uniqueEvent51",
        title: "Tea Tomorrow",
        startTime: dayjs().add(1, "hour").add(1, "day").unix(),
        endTime: dayjs().add(2, "hour").add(1, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent2",
        //        title: "Cookies",
        startTime: dayjs().add(2, "hour").unix(),
        endTime: dayjs().add(3, "hour").unix(),
        resourceTitle: "Det andet rum",
        resourceId: "M2",
      },
      {
        id: "uniqueEvent3",
        title: "Coffee",
        startTime: dayjs().add(3, "hour").add(15, "minutes").unix(),
        endTime: dayjs().add(4, "hour").unix(),
        resourceTitle: "Det tredje rum",
        resourceId: "M3",
      },
      {
        id: "uniqueEvent4",
        title: "Tea",
        startTime: dayjs().add(1, "hour").add(1, "day").unix(),
        endTime: dayjs().add(2, "hour").add(1, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent5",
        title: "Tea",
        startTime: dayjs().add(1, "hour").add(1, "day").unix(),
        endTime: dayjs().add(2, "hour").add(1, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent6",
        title: "Tea",
        startTime: dayjs().add(3, "hour").add(3, "day").unix(),
        endTime: dayjs().add(4, "hour").add(3, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
      {
        id: "uniqueEvent7",
        title: "Tea",
        startTime: dayjs().add(2, "hour").add(6, "day").unix(),
        endTime: dayjs().add(3, "hour").add(6, "day").unix(),
        resourceTitle: null,
        resourceId: "M4",
      },
    ],
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      duration: 5000,
      layout: "single",
      mediaContain: true,
      title: "Kalender",
      subTitle: "Underoverskrift",
      resourceAvailableText: "Lokalet er frit.",
      displayHeaders: true,
      resourceUnavailableText: "Det er optaget",
      image: ["/v1/media/00000000000000000000000001"],
      footerText: "Se mere på localhost/events",
      fontSize: "font-size-xl",
    },
  },
  {
    id: "calendar-1-single",
    templateData: {
      id: "01FRJPF4XATRN8PBZ35XN84PS6",
    },
    themeFile: null,
    feedData: [],
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      duration: 5000,
      layout: "single",
      mediaContain: false,
      title: "Kalender",
      subTitle: "Underoverskrift",
      resourceAvailableText: "Lokalet er frit.",
      resourceUnavailableText: "Det er optaget",
      image: ["/v1/media/00000000000000000000000001"],
      fontSize: "font-size-xl",
    },
  },
  {
    id: "calendar-3-multiple-days",
    templateData: {
      id: "01FRJPF4XATRN8PBZ35XN84PS6",
    },
    feedData: [
      {
        id: "uniqueEvent0",
        title: null,
        startTime: dayjs().add(1, "hour").add(30, "minutes").unix(),
        endTime: dayjs().add(2, "hour").unix(),
        resourceTitle: "Det tomme rum",
        resourceId: "M0",
      },
      {
        id: "uniqueEvent1",
        title: "",
        startTime: dayjs().add(2, "hour").add(30, "minutes").unix(),
        endTime: dayjs().add(3, "hour").unix(),
        resourceTitle:
          "Dette er en meget lang ressource titel som bliver på en linje og dotter ud",
        resourceId: "M1",
      },
    ],
    content: {
      duration: 5000,
      layout: "multipleDays",
      hasDateAndTime: true,
      title: "Kalender",
      subTitle: "Underoverskrift",
      // resourceUnavailableText: "DEt er tAGET!!!",
      resourceAvailableText: "Lokalet er frit.",
      displayHeaders: true,
      image: [],
      footerText: "Se mere på localhost/events",
      fontSize: "font-size-m",
    },
  },
  {
    id: "calendar-0-single-booking",
    "@id": "/v1/slides/1",
    templateData: {
      id: "01FRJPF4XATRN8PBZ35XN84PS6",
    },
    themeFile: null,
    feed: {
      resources: ["test-lokale@display-templates.local.itkdev.dk"],
    },
    feedData: [
      {
        id: "uniqueEvent0",
        title: "There will be cake",
        startTime: dayjs().add(15, "seconds").unix(),
        endTime: dayjs().add(1, "hour").unix(),
        resourceTitle: "Det tomme rum",
        resourceId: "M0",
      },
      {
        id: "uniqueEvent1",
        title: "The cake is a lie",
        startTime: dayjs().add(1, "hour").add(30, "minutes").unix(),
        endTime: dayjs().add(2, "hour").unix(),
        resourceTitle: "Det tomme rum",
        resourceId: "M0",
      },
      {
        id: "uniqueEvent51",
        title: "Tea Tomorrow - will be ignored.",
        startTime: dayjs().add(1, "hour").add(1, "day").unix(),
        endTime: dayjs().add(2, "hour").add(1, "day").unix(),
        resourceTitle: "Det tomme rum",
        resourceId: "M0",
      },
      {
        id: "uniqueEvent2",
        startTime: dayjs().add(2, "hour").unix(),
        endTime: dayjs().add(3, "hour").unix(),
        resourceTitle: "Det tomme rum",
        resourceId: "M0",
      },
      {
        id: "uniqueEvent3",
        title: "Coffee",
        startTime: dayjs().add(3, "hour").add(15, "minutes").unix(),
        endTime: dayjs().add(4, "hour").unix(),
        resourceTitle: "Det tomme rum",
        resourceId: "M0",
      },
    ],
    mediaData: {},
    // Disable dark mode for slide.
    darkModeEnabled: false,
    content: {
      duration: 60000,
      instantBookingEnabled: true,
      layout: "singleBooking",
      title: "M2.3",
      subTitle: "Mødelokale",
      resourceAvailableText: "Lokalet er frit.",
      displayHeaders: true,
      resourceUnavailableText: "Det er optaget",
      footerText: "Se mere på localhost/events",
      fontSize: "font-size-lg",
    },
  },
  {
    id: "calendar-1-single-booking",
    "@id": "/v1/slides/1",
    templateData: {
      id: "01FRJPF4XATRN8PBZ35XN84PS6",
    },
    themeFile: null,
    feed: {
      resources: ["test-lokale@display-templates.local.itkdev.dk"],
    },
    feedData: [
      {
        id: "uniqueEvent0",
        title: "There will be cake",
        startTime: dayjs().add(1, "seconds").unix(),
        endTime: dayjs().add(1, "hour").unix(),
        resourceTitle: "Det tomme rum",
        resourceId: "M0",
      },
    ],
    mediaData: {},
    // Disable dark mode for slide.
    darkModeEnabled: false,
    content: {
      duration: 11000,
      instantBookingEnabled: true,
      layout: "singleBooking",
      title: "M2.3",
      subTitle: "Mødelokale",
      resourceAvailableText: "Lokalet er frit.",
      displayHeaders: true,
      resourceUnavailableText: "Det er optaget",
      footerText: "Se mere på localhost/events",
      fontSize: "font-size-lg",
    },
  },
  {
    id: "contacts-underlined",
    templateData: {
      id: "01FPZ19YEHX7MQ5Q6ZS0WK0VEA",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/author.jpg",
        },
      },
      "/v1/media/00000000000000000000000002": {
        assets: {
          uri: "/fixtures/template/images/logo.png",
        },
      },
      "/v1/media/00000000000000000000000003": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      mediaContain: true,
      duration: 5000,
      contacts: [
        {
          title: "Chief of Medicine",
          name: "Bob Kelso",
          phone: "55510001",
          email: "kelso@@hospital.com",
          id: "uniqueContact1",
          image: ["/v1/media/00000000000000000000000001"],
        },
        {
          title: "Custodial Engineer",
          name: "The Janitor",
          phone: "55510002",
          email: "janitor@@hospital.com",
          id: "uniqueContact2",
          image: ["/v1/media/00000000000000000000000002"],
        },
        {
          title: "Resident Doctor",
          name: "Elliot Reid",
          phone: "55510003",
          email: "ereid@@hospital.com",
          id: "uniqueContact3",
          image: ["/v1/media/00000000000000000000000003"],
        },
        {
          name: "Christopher Turk",
          phone: "55510004",
          email: "turk@hospital.com",
          id: "uniqueContact4",
        },
        {
          name: "Carla Espinosa",
          phone: "55510005",
          email: "carla@hospital.com",
          id: "uniqueContact5",
        },
        {
          name: "Ted Buckland",
          phone: "55510006",
          email: "ted@@hospital.com",
          id: "uniqueContact6",
        },
      ],
      separator: true,
    },
  },
  {
    id: "contacts-not-underlined",
    templateData: {
      id: "01FPZ19YEHX7MQ5Q6ZS0WK0VEA",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/author.jpg",
        },
      },
      "/v1/media/00000000000000000000000002": {
        assets: {
          uri: "/fixtures/template/images/author.jpg",
        },
      },
      "/v1/media/00000000000000000000000003": {
        assets: {
          uri: "/fixtures/template/images/author.jpg",
        },
      },
    },
    content: {
      mediaContain: false,
      duration: 5000,
      separator: false,
    },
  },
  {
    id: "iframe-0",
    templateData: {
      id: "01FQBJQ2M3544ZKAADPWBXHY71",
    },
    content: {
      duration: 5000,
      source: "https://display.local.itkdev.dk/docs",
    },
  },
  {
    id: "image-text-0",
    templateData: {
      id: "01FP2SNGFN0BZQH03KCBXHKYHG",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      duration: 5000,
      title: "Overskriften er her",
      text: "Dette er brødtekst lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
      image: ["/v1/media/00000000000000000000000001"],
      boxAlign: "left",
      boxMargin: false,
      shadow: true,
      separator: true,
      halfSize: true,
      reversed: false,
      mediaContain: true,
      fontSize: "font-size-xl",
    },
  },
  {
    id: "image-text-1",
    templateData: {
      id: "01FP2SNGFN0BZQH03KCBXHKYHG",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      duration: 5000,
      title: "Overskriften er her",
      text: "Dette er brødtekst lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
      image: ["/v1/media/00000000000000000000000001"],
      boxAlign: "top",
      boxMargin: true,
      shadow: true,
      separator: false,
      halfSize: false,
      reversed: false,
      mediaContain: false,
      fontSize: "font-size-sm",
    },
  },
  {
    id: "image-text-1-multiple-images",
    templateData: {
      id: "01FP2SNGFN0BZQH03KCBXHKYHG",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
      "/v1/media/00000000000000000000000002": {
        assets: {
          uri: "/fixtures/template/images/mountain2.jpeg",
        },
      },
      "/v1/media/00000000000000000000000003": {
        assets: {
          uri: "/fixtures/template/images/mountain3.jpeg",
        },
      },
    },
    content: {
      duration: 15000,
      title: "Slide 14",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
      image: [
        "/v1/media/00000000000000000000000001",
        "/v1/media/00000000000000000000000002",
        "/v1/media/00000000000000000000000003",
      ],
      boxAlign: "right",
      boxMargin: false,
      shadow: true,
      separator: true,
      halfSize: true,
      mediaContain: true,
      reversed: true,
      fontSize: "font-size-m",
      disableImageFade: false,
    },
  },
  {
    id: "image-text-2-logo",
    templateData: {
      id: "01FP2SNGFN0BZQH03KCBXHKYHG",
    },
    themeFile: null,
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      duration: 5000,
      title: "Slide 1",
      text: "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
      image: ["/v1/media/00000000000000000000000001"],
      boxAlign: "right",
      boxMargin: false,
      shadow: true,
      separator: true,
      halfSize: true,
      reversed: false,
      fontSize: "font-size-xs",
      showLogo: true,
      logoMargin: true,
      logoSize: "logo-size-m",
      logoPosition: "logo-position-bottom-right",
    },
  },
  {
    id: "image-text-3-font-sizes",
    templateData: {
      id: "01FP2SNGFN0BZQH03KCBXHKYHG",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      duration: 5000,
      title: "Slide 123121",
      text: "<h1>Fisk</h1><h2>Hest</h2><h3>Ræv</h3>Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
      image: ["/v1/media/00000000000000000000000001"],
      boxAlign: "right",
      boxMargin: false,
      shadow: true,
      separator: true,
      halfSize: true,
      reversed: false,
      fontSize: "font-size-lg",
    },
  },
  {
    id: "image-text-reversed",
    templateData: {
      id: "01FP2SNGFN0BZQH03KCBXHKYHG",
    },
    themeFile: "/fixtures/example.css",
    content: {
      duration: 5000,
      title: "Overskriften er her",
      text: "Dette er brødtekst lorem ipsum dolor sit amet....",
      image: [],
      boxAlign: "top",
      boxMargin: false,
      shadow: true,
      separator: true,
      halfSize: true,
      reversed: true,
      mediaContain: true,
      fontSize: "font-size-xl",
    },
  },
  {
    id: "image-text-4-test-theme",
    templateData: {
      id: "01FP2SNGFN0BZQH03KCBXHKYHG",
    },
    themeFile: "/fixtures/example.css",
    content: {
      duration: 5000,
      title: "Overskriften er her",
      text: "Dette er brødtekst lorem ipsum dolor sit amet....",
      image: [],
      boxAlign: "top",
      boxMargin: false,
      shadow: true,
      separator: false,
      halfSize: false,
      reversed: false,
      mediaContain: true,
      fontSize: "font-size-xl",
    },
  },
  {
    id: "instagram-0",
    templateData: {
      id: "01FTZC0RKJYHG4JVZG5K709G46",
    },
    darkModeEnabled: false,
    content: {
      duration: 1000,
      hashtagText: "#myhashtag",
      orientation: "vertical",
      imageWidth: 20,
      entryDuration: 4,
      maxEntries: 5,
      mediaContain: true,
    },
    feedData: [
      {
        text: "#mountains #horizon",
        textMarkup:
          '<div class="text">Sed nulla lorem, varius sodales justo ac, ultrices placerat nunc.</div>\n<div class="tags"><span class="tag">#mountains</span> <span class="tag">#horizon</span> Lorem ipsum ...</div>',
        mediaUrl: "/fixtures/template/images/mountain1.jpeg",
        videoUrl: null,
        username: "username",
        createdTime: "2022-02-03T08:50:07",
      },
      {
        text: "#mountains #horizon #sky",
        textMarkup:
          '<div class="text">Aenean consequat sem ut tortor auctor, eget volutpat libero consequat. Donec lacinia varius quam, ut efficitur diam ultrices et. Aliquam eget augue at felis rhoncus egestas. Sed porttitor elit a tellus tempus, sed tempus sapien finibus. Nam at dapibus sem. Aliquam sit amet feugiat ex. Ut dapibus, mi eu fermentum dignissim, sem ipsum vulputate est, sit amet euismod orci odio pharetra massa.</div>\n<div class="tags"><span class="tag">#mountains</span> <span class="tag">#horizon</span> <span class="tag">#sky</span> Lorem ipsum and mountains ...</div>',
        mediaUrl: "/fixtures/template/images/mountain2.jpeg",
        videoUrl: null,
        username: "username2",
        createdTime: "2022-01-03T08:50:07",
      },
      {
        text: "#video",
        textMarkup:
          '<div class="text">Interdum et malesuada fames ac ante ipsum primis in faucibus. Suspendisse rhoncus metus nec consequat commodo. Duis a rhoncus lorem. Vestibulum nec blandit ipsum, ut lobortis purus. In ultrices mauris vel felis pellentesque imperdiet. Sed ultricies mauris vel nisi mattis, tincidunt dictum nisl finibus. Nunc in ultrices dui.</div>\n<div class="tags"><span class="tag">#video</span> Lorem ipsum and video ...</div>',
        mediaUrl: null,
        videoUrl: "/fixtures/template/videos/test.mp4",
        username: "username2",
        createdTime: "2022-01-03T08:50:07",
      },
    ],
  },
  {
    id: "instagram-1-no-max-entries",
    templateData: {
      id: "01FTZC0RKJYHG4JVZG5K709G46",
    },
    darkModeEnabled: false,
    content: {
      duration: 1000,
      hashtagText: "",
      orientation: "landscape",
      imageWidth: 40,
      entryDuration: 1,
      maxEntries: "",
      mediaContain: true,
    },
    feedData: [
      {
        username: "username1",
      },
      {
        username: "username2",
      },
      {
        username: "username3",
      },
      {
        username: "username4",
      },
      {
        username: "username5",
      },
      {
        username: "username6",
      },
    ],
  },
  {
    id: "instagram-2-no-entries",
    templateData: {
      id: "01FTZC0RKJYHG4JVZG5K709G46",
    },
    darkModeEnabled: false,
    content: {
      duration: 1000,
      hashtagText: "",
      orientation: "landscape",
      imageWidth: 40,
      entryDuration: 1,
      maxEntries: "",
      mediaContain: true,
    },
    feedData: [],
  },
  {
    id: "news-feed-0",
    templateData: {
      id: "01JEWPAFF93YSF418TH72W1SBA",
    },
    themeFile: null,
    // Disable dark mode for slide.
    darkModeEnabled: false,
    feed: {
      configuration: {
        numberOfEntries: 5,
        entryDuration: 5,
      },
    },
    feedData: {
      title: "Lorem Ipsum",
      entries: [
        {
          categories: ["Nyheder"],
          author: {
            name: "Test Testesen",
            uri: null,
            email: null,
          },
          lastModified: "2024-11-18T08:31:47+00:00",
          title: "Aenean scelerisque ligula ante, sed tristique tellus?",
          publicId: "136880",
          link: "https://example.com/news/1",
          host: "https://example.com",
          elements: [],
          medias: [
            {
              nodeName: null,
              type: null,
              url: "/fixtures/template/images/sunset-full-hd.jpg",
              length: null,
              title: null,
              description: null,
              thumbnail: "/fixtures/template/images/sunset-full-hd.jpg",
            },
          ],
          summary:
            "Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl.",
          content:
            "Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl.",
        },
        {
          categories: ["Nyheder"],
          author: {
            name: "Aenean Scelerisque",
            uri: null,
            email: null,
          },
          lastModified: "2024-11-18T08:31:47+00:00",
          title: "Duis volutpat orci lectus.",
          publicId: "136880",
          link: "https://example.com/news/2",
          host: "https://example.com",
          elements: [],
          medias: [
            {
              nodeName: null,
              type: null,
              url: "/fixtures/template/images/mountain4.jpeg",
              length: null,
              title: null,
              description: null,
              thumbnail: "/fixtures/template/images/mountain4.jpeg",
            },
          ],
          summary: "Summary2",
          content:
            "Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl.",
        },
        {
          title: "Lorem ipsum dolor sit amet.",
          lastModified: "2023-02-13T07:00:00.360Z",
          content:
            "Aenean scelerisque ligula ante, sed tristique tellus blandit sit amet. Vestibulum sagittis lobortis purus quis tempor. Aliquam pretium vitae risus id condimentum.",
        },
      ],
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      entryDuration: 3,
      mediaContain: true,
      fallbackImage: ["/v1/media/00000000000000000000000001"],
    },
  },
  {
    id: "news-feed-no-media-contain",
    templateData: {
      id: "01JEWPAFF93YSF418TH72W1SBA",
    },
    themeFile: null,
    // Disable dark mode for slide.
    darkModeEnabled: false,
    feed: {
      configuration: {
        numberOfEntries: 5,
        entryDuration: 5,
      },
    },
    feedData: {
      title: "Lorem Ipsum",
      entries: [
        {
          categories: ["Nyheder"],
          author: {
            name: "Test Testesen",
            uri: null,
            email: null,
          },
          lastModified: "2024-11-18T08:31:47+00:00",
          title: "Aenean scelerisque ligula ante, sed tristique tellus?",
          publicId: "136880",
          link: "https://example.com/news/1",
          host: "https://example.com",
          elements: [],
          medias: [
            {
              nodeName: null,
              type: null,
              url: "/fixtures/template/images/sunset-full-hd.jpg",
              length: null,
              title: null,
              description: null,
              thumbnail: "/fixtures/template/images/sunset-full-hd.jpg",
            },
          ],
          summary:
            "Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl.",
          content:
            "Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl.",
        },
        {
          categories: ["Nyheder"],
          author: {
            name: "Aenean Scelerisque",
            uri: null,
            email: null,
          },
          lastModified: "2024-11-18T08:31:47+00:00",
          title: "Duis volutpat orci lectus.",
          publicId: "136880",
          link: "https://example.com/news/3",
          host: "https://example.com",
          elements: [],
          medias: [
            {
              nodeName: null,
              type: null,
              url: "/fixtures/template/images/mountain4.jpeg",
              length: null,
              title: null,
              description: null,
              thumbnail: "/fixtures/template/images/mountain4.jpeg",
            },
          ],
          summary:
            "Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl.",
          content:
            "Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl.",
        },
        {
          title: "Lorem ipsum dolor sit amet.",
          lastModified: "2023-02-13T07:00:00.360Z",
          content:
            "Aenean scelerisque ligula ante, sed tristique tellus blandit sit amet. Vestibulum sagittis lobortis purus quis tempor. Aliquam pretium vitae risus id condimentum.",
        },
      ],
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      entryDuration: 3,
      mediaContain: false,
      fallbackImage: ["/v1/media/00000000000000000000000001"],
      readMore: "Read more text",
    },
  },
  {
    id: "poster-0-single",
    templateData: {
      id: "01FWJZQ25A1868V63CWYYHQFKQ",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    feed: {
      configuration: {
        overrideTitle: null,
        overrideSubTitle: null,
        overrideTicketPrice: null,
        overrideReadMoreUrl: null,
        readMoreText: null,
        hideTime: false,
      },
    },
    feedData: [
      {
        ticketPurchaseUrl: "www.example.dk",
        excerpt:
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua....",
        name: "Lorem ipsum",
        url: "www.example.dk",
        image: "/fixtures/template/images/mountain1.jpeg",
        startDate: "2021-06-21T14:00:00+00:00",
        endDate: "2021-06-21T15:00:00+00:00",
        ticketPriceRange: "75-150 kr.",
        eventStatusText: null,
        place: {
          name: "Lorem ipsum, Aarhus C",
          streetAddress: "Vej 2",
          addressLocality: "Aarhus",
          postalCode: "8000",
          image: null,
          telephone: null,
        },
      },
    ],
    content: {
      // "single" or "subscription"
      feedType: "single",
      eventId: "",
      occurrenceId: "",
      entryDuration: 10,
      showLogo: true,
      mediaContain: true,
    },
  },
  {
    id: "poster-0-single-override",
    templateData: {
      id: "01FWJZQ25A1868V63CWYYHQFKQ",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    feed: {
      configuration: {
        overrideTitle: "Override title",
        overrideSubTitle: "Override subtitle",
        overrideTicketPrice: "Override ticket price",
        overrideReadMoreUrl: "https://example.com/",
        readMoreText: "Læs mere her: www.example.com",
        hideTime: true,
      },
    },
    feedData: [
      {
        ticketPurchaseUrl: "www.example.dk",
        excerpt:
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua....",
        name: "Lorem ipsum",
        url: "www.example.dk",
        image: "/fixtures/template/images/mountain1.jpeg",
        startDate: "2021-06-21T14:00:00+00:00",
        endDate: "2021-06-21T15:00:00+00:00",
        ticketPriceRange: "75-150 kr.",
        eventStatusText: null,
        place: {
          name: "Lorem ipsum, Aarhus C",
          streetAddress: "Vej 2",
          addressLocality: "Aarhus",
          postalCode: "8000",
          image: null,
          telephone: null,
        },
      },
    ],
    content: {
      // "single" or "subscription"
      feedType: "single",
      eventId: "",
      occurrenceId: "",
      entryDuration: 10,
      showLogo: true,
      mediaContain: true,
    },
  },
  {
    id: "poster-1-subscription",
    templateData: {
      id: "01FWJZQ25A1868V63CWYYHQFKQ",
    },
    themeFile: null,
    feed: {
      configuration: {
        overrideTitle: null,
        overrideSubTitle: null,
        overrideTicketPrice: null,
        overrideReadMoreUrl: null,
        readMoreText: "Læs mere her: www.example.com",
        hideTime: false,
      },
    },
    feedData: [
      {
        ticketPurchaseUrl: "www.example.dk",
        excerpt:
          "Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua....",
        name: "Lorem ipsum",
        url: "www.example.dk",
        image: "/fixtures/template/images/mountain1.jpeg",
        startDate: "2021-08-21T14:00:00+00:00",
        endDate: "2021-09-21T15:00:00+00:00",
        ticketPriceRange: "75-150 kr.",
        eventStatusText: null,
        place: {
          name: "Lorem ipsum, Aarhus C",
          streetAddress: "Vej 2",
          addressLocality: "Aarhus",
          postalCode: "8000",
          image: null,
          telephone: null,
        },
      },
      {
        ticketPurchaseUrl: "www.example2.dk",
        excerpt: "Ipsum lorem dolor...",
        name: "Ipsum lorem",
        url: "www.example2.dk",
        image: "/fixtures/template/images/mountain2.jpeg",
        startDate: "2021-06-21T14:00:00+00:00",
        endDate: "2021-06-21T15:00:00+00:00",
        ticketPriceRange: "En milliard kroner.",
        eventStatusText: null,
        place: {
          name: "Lorem ipsum, Aarhus C",
          streetAddress: "Vej 2",
          addressLocality: "Aarhus",
          postalCode: "8000",
          image: null,
          telephone: null,
        },
      },
    ],
    content: {
      // "single" or "subscription"
      feedType: "subscription",
      eventId: "",
      occurrenceId: "",
      duration: 2000,
    },
  },
  {
    id: "poster-2-single-no-feed",
    templateData: {
      id: "01FWJZQ25A1868V63CWYYHQFKQ",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    feed: {
      configuration: {
        overrideTitle: null,
        overrideSubTitle: null,
        overrideTicketPrice: null,
        overrideReadMoreUrl: null,
        readMoreText: "Læs mere her: www.example.com",
        hideTime: false,
      },
    },
    feedData: null,
    content: {
      // "single" or "subscription"
      feedType: "single",
      eventId: "",
      occurrenceId: "",
      entryDuration: 10,
      showLogo: true,
    },
  },
  {
    id: "rss-0-no-feed-progress",
    templateData: {
      id: "01FQC300GGWCA7A8H0SXY6P9FG",
    },
    themeFile: null,
    feed: {
      configuration: {
        numberOfEntries: 5,
        entryDuration: 2,
        showFeedProgress: false,
      },
    },
    feedData: {
      title: "Lorem Ipsum",
      entries: [
        {
          title: "Lorem ipsum dolor sit amet.",
          lastModified: "2023-02-13T07:00:00.360Z",
          content:
            "Aenean scelerisque ligula ante, sed tristique tellus blandit sit amet. Vestibulum sagittis lobortis purus quis tempor. Aliquam pretium vitae risus id condimentum.",
        },
        {
          title:
            "Morbi lorem augue, consequat non eros in, commodo sagittis lectus.",
          lastModified: "2021-08-12T11:08:31.360Z",
          content:
            "Quisque tortor elit, congue id sapien nec, rutrum eleifend ante. Maecenas diam tortor, eleifend ac pretium at, sagittis eget justo.",
        },
        {
          title:
            "Nullam dui massa, malesuada eu libero tincidunt, cursus posuere mauris.",
          lastModified: "2021-08-13T11:08:31.360Z",
          content:
            "Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Donec et eros non quam aliquet porta vestibulum sodales est.",
        },
        {
          title: "Proin tempor lacinia velit, et gravida nunc faucibus eget.",
          lastModified: "2021-08-14T11:08:31.360Z",
          content:
            "Etiam lobortis diam purus, a condimentum nunc feugiat nec. Nunc porttitor tortor eget tortor fermentum, ac porttitor nulla imperdiet. Donec feugiat ipsum in purus congue semper. Cras ligula ipsum, porttitor eu neque at, interdum tincidunt tellus.",
        },
        {
          title: "Sed ut massa eros.",
          lastModified: "2021-08-15T11:08:31.360Z",
          content:
            "Suspendisse a dapibus purus, ac lacinia urna. Maecenas lobortis dui in nisl feugiat ultricies. Nulla turpis dolor, pharetra eget ligula eget, porta tempus est. Suspendisse et odio ultricies, interdum turpis in, efficitur eros.",
        },
      ],
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      image: ["/v1/media/00000000000000000000000001"],
      fontSize: "font-size-m",
      mediaContain: true,
    },
  },
  {
    id: "rss-1-with-progress",
    templateData: {
      id: "01FQC300GGWCA7A8H0SXY6P9FG",
    },
    themeFile: null,
    feed: {
      configuration: {
        numberOfEntries: 5,
        entryDuration: 2,
        showFeedProgress: true,
      },
    },
    feedData: {
      title: "Lorem Ipsum",
      entries: [
        {
          title: "Lorem ipsum dolor sit amet.",
          lastModified: "2023-02-13T07:00:00.360Z",
          content:
            "Aenean scelerisque ligula ante, sed tristique tellus blandit sit amet. Vestibulum sagittis lobortis purus quis tempor. Aliquam pretium vitae risus id condimentum.",
        },
        {
          title:
            "Morbi lorem augue, consequat non eros in, commodo sagittis lectus.",
          lastModified: "2021-08-12T11:08:31.360Z",
          content:
            "Quisque tortor elit, congue id sapien nec, rutrum eleifend ante. Maecenas diam tortor, eleifend ac pretium at, sagittis eget justo.",
        },
        {
          title:
            "Nullam dui massa, malesuada eu libero tincidunt, cursus posuere mauris.",
          lastModified: "2021-08-13T11:08:31.360Z",
          content:
            "Duis volutpat orci lectus, vel fringilla tortor pharetra non. Nunc eget dui quam. Quisque non nulla et ante consequat tempor sit amet ut nisl. Donec et eros non quam aliquet porta vestibulum sodales est.",
        },
        {
          title: "Proin tempor lacinia velit, et gravida nunc faucibus eget.",
          lastModified: "2021-08-14T11:08:31.360Z",
          content:
            "Etiam lobortis diam purus, a condimentum nunc feugiat nec. Nunc porttitor tortor eget tortor fermentum, ac porttitor nulla imperdiet. Donec feugiat ipsum in purus congue semper. Cras ligula ipsum, porttitor eu neque at, interdum tincidunt tellus.",
        },
        {
          title: "Sed ut massa eros.",
          lastModified: "2021-08-15T11:08:31.360Z",
          content:
            "Suspendisse a dapibus purus, ac lacinia urna. Maecenas lobortis dui in nisl feugiat ultricies. Nulla turpis dolor, pharetra eget ligula eget, porta tempus est. Suspendisse et odio ultricies, interdum turpis in, efficitur eros.",
        },
      ],
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      image: ["/v1/media/00000000000000000000000001"],
      fontSize: "font-size-m",
      mediaContain: true,
    },
  },
  {
    id: "slideshow-0",
    templateData: {
      id: "01FP2SNSC9VXD10ZKXQR819NS9",
    },
    themeFile: null,
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
      "/v1/media/00000000000000000000000002": {
        assets: {
          uri: "/fixtures/template/images/mountain2.jpeg",
        },
      },
      "/v1/media/00000000000000000000000003": {
        assets: {
          uri: "/fixtures/template/images/mountain3.jpeg",
        },
      },
      "/v1/media/00000000000000000000000004": {
        assets: {
          uri: "/fixtures/template/images/mountain4.jpeg",
        },
      },
    },
    content: {
      imageDuration: 5,
      images: [
        "/v1/media/00000000000000000000000001",
        "/v1/media/00000000000000000000000002",
        "/v1/media/00000000000000000000000003",
        "/v1/media/00000000000000000000000004",
      ],
      showLogo: true,
      logoSize: "l",
      mediaContain: true,
      logoPosition: "logo-position-bottom-right",
      transition: "fade",
      logoMargin: true,
      animation: "zoom-out-middle",
    },
  },
  {
    id: "slideshow-1-no-stuff",
    templateData: {
      id: "01FP2SNSC9VXD10ZKXQR819NS9",
    },
    themeFile: null,
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
      "/v1/media/00000000000000000000000002": {
        assets: {
          uri: "/fixtures/template/images/mountain2.jpeg",
        },
      },
      "/v1/media/00000000000000000000000003": {
        assets: {
          uri: "/fixtures/template/images/mountain3.jpeg",
        },
      },
      "/v1/media/00000000000000000000000004": {
        assets: {
          uri: "/fixtures/template/images/mountain4.jpeg",
        },
      },
    },
    content: {
      imageDuration: 5,
      images: [
        "/v1/media/00000000000000000000000001",
        "/v1/media/00000000000000000000000002",
        "/v1/media/00000000000000000000000003",
        "/v1/media/00000000000000000000000004",
      ],
      transition: null,
      animation: null,
      showLogo: false,
      logoSize: "logo-size-l",
      logoPosition: "logo-position-bottom-left",
    },
  },
  {
    id: "slideshow-2",
    templateData: {
      id: "01FP2SNSC9VXD10ZKXQR819NS9",
    },
    themeFile: null,
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
      "/v1/media/00000000000000000000000002": {
        assets: {
          uri: "/fixtures/template/images/mountain2.jpeg",
        },
      },
      "/v1/media/00000000000000000000000003": {
        assets: {
          uri: "/fixtures/template/images/mountain3.jpeg",
        },
      },
      "/v1/media/00000000000000000000000004": {
        assets: {
          uri: "/fixtures/template/images/mountain4.jpeg",
        },
      },
    },
    // Disable dark mode for slide.
    darkModeEnabled: false,
    content: {
      imageDuration: 5,
      images: [
        "/v1/media/00000000000000000000000001",
        "/v1/media/00000000000000000000000002",
        "/v1/media/00000000000000000000000003",
        "/v1/media/00000000000000000000000004",
      ],
      showLogo: true,
      logoSize: "l",
      mediaContain: true,
      logoPosition: "logo-position-top-right",
      transition: "fade",
      animation: "none",
    },
  },
  {
    id: "slideshow-3-random",
    templateData: {
      id: "01FP2SNSC9VXD10ZKXQR819NS9",
    },
    themeFile: null,
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
      "/v1/media/00000000000000000000000002": {
        assets: {
          uri: "/fixtures/template/images/mountain2.jpeg",
        },
      },
      "/v1/media/00000000000000000000000003": {
        assets: {
          uri: "/fixtures/template/images/mountain3.jpeg",
        },
      },
      "/v1/media/00000000000000000000000004": {
        assets: {
          uri: "/fixtures/template/images/mountain4.jpeg",
        },
      },
    },
    // Disable dark mode for slide.
    darkModeEnabled: false,
    content: {
      imageDuration: 5,
      images: [
        "/v1/media/00000000000000000000000001",
        "/v1/media/00000000000000000000000002",
        "/v1/media/00000000000000000000000003",
        "/v1/media/00000000000000000000000004",
      ],
      showLogo: true,
      logoSize: "l",
      mediaContain: false,
      logoPosition: "logo-position-top-right",
      transition: "fade",
      animation: "random",
    },
  },
  {
    id: "table-0",
    templateData: {
      id: "01FQBJFKM0YFX1VW5K94VBSNCP",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      duration: 5000,
      image: ["/v1/media/00000000000000000000000001"],
      title: "Overskrift",
      text: "Bread text",
      fontPlacement: "bottom",
      fontSize: "font-size-lg",
      mediaContain: false,
      table: [
        {
          type: "header",
          columns: [
            {
              Header: "Kolonne 1",
              key: "1",
              accessor: "accessor-01FQBY38QR2C6YJWESZ288PC5F",
            },
            {
              Header: "Kolonne 2",
              key: "2",
              accessor: "accessor-01FQBY39P5Q458SWS2V1SYBVNQ",
            },
          ],
        },
        {
          "accessor-01FQBY38QR2C6YJWESZ288PC5F": "Række 1",
          key: "key-01FQBY3APH6SPBKVHTRXVRS9VJ",
          "accessor-01FQBY39P5Q458SWS2V1SYBVNQ": "Række 1, celle 2",
        },
        {
          "accessor-01FQBY38QR2C6YJWESZ288PC5F": "Række 2",
          key: "key-01FQBY3BCWREFQBEVQQF2KH08S",
          "accessor-01FQBY39P5Q458SWS2V1SYBVNQ": "Række 2, celle 2",
        },
      ],
    },
  },
  {
    id: "table-1",
    templateData: {
      id: "01FQBJFKM0YFX1VW5K94VBSNCP",
    },
    themeFile: null,
    content: {
      duration: 5000,
      title: "Overskrift2",
      text: "Bread text",
      fontPlacement: "top",
      fontSize: "font-size-s",
      mediaContain: true,
      separator: false,
      table: [
        {
          type: "header",
          columns: [
            {
              Header: "Kolonne 1",
              key: "1",
              accessor: "accessor-01FQBY38QR2C6YJWESZ288PC5F",
            },
            {
              Header: "Kolonne 2",
              key: "2",
              accessor: "accessor-01FQBY39P5Q458SWS2V1SYBVNQ",
            },
            {
              Header: "Kolonne 3",
              key: "3",
              accessor: "accessor-01FQBY39P5Q458SWS3V1SYBVNQ",
            },
          ],
        },
        {
          "accessor-01FQBY38QR2C6YJWESZ288PC5F": "Række 1, kolonne 1",
          key: "key-01FQBY3APH6SPBKVHTRXVRS9VJ",
          "accessor-01FQBY39P5Q458SWS2V1SYBVNQ": "Række 1, kolonne 2",
          "accessor-01FQBY39P5Q458SWS3V1SYBVNQ": "Række 1, kolonne 3",
        },
        {
          "accessor-01FQBY38QR2C6YJWESZ288PC5F": "Række 2, kolonne 1",
          key: "key-01FQBY3BCWREFQBEVQQF2KH08S",
          "accessor-01FQBY39P5Q458SWS2V1SYBVNQ": "Række 2, kolonne 2",
          "accessor-01FQBY39P5Q458SWS3V1SYBVNQ": "Række 2, kolonne 3",
        },
        {
          "accessor-01FQBY38QR2C6YJWESZ288PC5F": "Række 3, kolonne 1",
          key: "key-01FQBY3BCWREFQBEVQQF2KH08S",
          "accessor-01FQBY39P5Q458SWS2V1SYBVNQ": "Række 3, kolonne 2",
          "accessor-01FQBY39P5Q458SWS3V1SYBVNQ": "Række 3, kolonne 3",
        },
      ],
    },
  },
  {
    id: "travel-multiple-stations",
    templateData: {
      id: "01FZD7K807VAKZ99BGSSCHRJM6",
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      numberOfJourneys: 13,
      station: [
        { id: "751434104", name: "Kollund Kro" },
        { id: "503000201", name: "Kollund Kro" },
        { id: "53014", name: "Rolighedsvej" },
        { id: "44061", name: "Roløkke (Oddevej)" },
        { id: "3342", name: "Rolfsvej (Esrumvej)" },
        { id: "3269", name: "Rolfsvej (Esrumvej)" },
        { id: "41565", name: "Rolfsvej (Maribovej)" },
        { id: "813041802", name: "Rolykkevej (Sæbygårdvej / Sæby)" },
      ],
      iframeTitle: "Titel til iframe",
      image: ["/v1/media/00000000000000000000000001"],
      mediaContain: true,
    },
  },
  {
    id: "travel-feed-stations",
    templateData: {
      id: "01FZD7K807VAKZ99BGSSCHRJM6",
    },
    feedData: [
      { id: "860005301", name: "Aarhus H" },
      { id: "751434104", name: "Aarhus Rutebilstation" },
    ],
    content: {
      numberOfJourneys: 4,
      busOrTram: "bus",
      iframeTitle: "Fra feed",
    },
  },
  {
    id: "travel-feed-overrides-legacy-stations",
    templateData: {
      id: "01FZD7K807VAKZ99BGSSCHRJM6",
    },
    feedData: [{ id: "860005301", name: "Aarhus H" }],
    content: {
      numberOfJourneys: 4,
      station: [{ id: "41565", name: "Rolfsvej (Maribovej)" }],
      busOrTram: "bus",
      iframeTitle: "Fra feed",
    },
  },
  {
    id: "travel-spacious-info-box",
    templateData: {
      id: "01FZD7K807VAKZ99BGSSCHRJM6",
    },
    content: {
      numberOfJourneys: 1,
      station: [
        { id: "41565", name: "Rolfsvej (Maribovej)" },
        { id: "813041802", name: "Rolykkevej (Sæbygårdvej / Sæby)" },
      ],
      busOrTram: "tram",
      iframeTitle: "Aarhus H (Letbane)",
      title: "Stor infoboks!",
      text: "<p>Tekst på slide med stor infoboks!</p>",
      distance: "43 km",
      timeModerate: "15-37 minutter",
      timeFast: "3-23 minutter",
      monitorLayout: "night",
      disableIcons: true,
    },
  },
  {
    id: "travel-one-station",
    templateData: {
      id: "01FZD7K807VAKZ99BGSSCHRJM6",
    },
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    content: {
      numberOfJourneys: 6,
      station: [
        {
          name: "Aarhus H (Letbane)",
          x: "10203278",
          y: "56149932",
          id: "860005301",
        },
      ],
      busOrTram: "tram",
      iframeTitle: "Aarhus H (Letbane)",
      title: "Én station",
      text: "<p>Tekst på slide med én station</p>",
      distance: "43 km",
      timeModerate: "15-37 minutter",
      timeFast: "3-23 minutter",
      image: ["/v1/media/00000000000000000000000001"],
      monitorLayout: "night",
      disableIcons: true,
    },
  },
  {
    id: "video-0",
    templateData: {
      id: "01FQBJFKM0YFX1VW5K94VBSNCC",
    },
    themeFile: null,
    mediaData: {
      "/v1/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/videos/test.mp4",
        },
      },
    },
    content: {
      mediaContain: true,
      video: ["/v1/media/00000000000000000000000001"],
    },
  },
  {
    id: "vimeo-player-0",
    templateData: {
      id: "01FQBJQ2M3544ZKAADPWBXHY17",
    },
    content: {
      duration: 5000,
      vimeoid: "882393277",
      mediaContain: true,
    },
  },
  {
    id: "kk-event-full",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "ev-full-1",
        title: "Kulturhavn Festival 2025",
        description:
          "En todags festival med musik, mad og aktiviteter for hele familien.",
        startDate: "2025-06-15T16:00:00+02:00",
        endDate: "2025-06-15T19:00:00+02:00",
        allDay: false,
        url: "https://brugbyen.kk.dk/kulturhavn-festival",
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "Kulturhavn KBH",
          streetAddress: "Nordre Toldbod 1",
          postalCode: "1259",
          city: "København K",
        },
        price: {
          free: false,
          text: "50 DKK",
          url: "https://tickets.example",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: false,
      hideLocation: false,
      hidePrice: false,
      hideUrl: false,
      freeText: "Gratis",
      descriptionMaxLength: 220,
    },
  },
  {
    id: "kk-event-minimal",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "ev-min-1",
        title: "Kun en titel",
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: false,
      hideLocation: false,
      hidePrice: false,
      hideUrl: false,
      freeText: "Gratis",
    },
  },
  {
    id: "kk-event-overrides",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "ov-1",
        title: "Feed titel",
        url: "https://brugbyen.kk.dk/ignored",
        place: {
          name: "Venue",
        },
        price: {
          free: true,
          text: "",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: true,
      hideLocation: false,
      hidePrice: false,
      hideUrl: false,
      overrideTitle: "Overstyr titel",
      overrideUrl: "https://overstyr.example",
      freeText: "Gratis",
    },
  },
  {
    id: "kk-event-hide-time",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "ht-1",
        title: "Skjul tidspunkt",
        startDate: "2025-06-15T16:00:00+02:00",
        endDate: "2025-06-15T19:00:00+02:00",
        place: {
          name: "Kulturhavn KBH",
          streetAddress: "Nordre Toldbod 1",
          postalCode: "1259",
          city: "København K",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: true,
      hideLocation: false,
      hidePrice: true,
      hideUrl: true,
      hideTime: true,
      freeText: "Gratis",
    },
  },
  {
    id: "kk-event-logo",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/kk-logo-placeholder.svg",
        },
      },
    },
    feedData: [
      {
        id: "lg-1",
        title: "Med logo og QR",
        url: "https://brugbyen.kk.dk/qr-event",
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: true,
      hideLocation: true,
      hidePrice: true,
      hideUrl: false,
      showQrCode: true,
      showLogo: true,
      logoSize: "logo-size-m",
      logoPosition: "logo-position-bottom-right",
      logoMargin: true,
      freeText: "Gratis",
    },
  },
  {
    id: "kk-event-empty",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
    },
  },
  {
    id: "kk-event-split-5050",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "sp-1",
        title: "Halv og halv",
        description: "Vandret opdeling 50/50, lodret opdeling 60/40.",
        startDate: "2025-06-15T16:00:00+02:00",
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "Kulturhavn KBH",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "50-50",
      splitVertical: "60-40",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: false,
      hideLocation: false,
      hidePrice: true,
      hideUrl: true,
      freeText: "Gratis",
    },
  },
  {
    id: "kk-event-reversed",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "rev-1",
        title: "Ombyttet visning",
        description: "Indholdet står til venstre for billedet.",
        startDate: "2025-06-15T16:00:00+02:00",
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "Kulturhavn KBH",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: false,
      hideLocation: false,
      hidePrice: true,
      hideUrl: true,
      freeText: "Gratis",
      reversed: true,
    },
  },
  {
    id: "kk-event-full-background",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "fb-1",
        title: "Billede i fuld baggrund",
        description: "Indholdspanelet ligger oven på billedet.",
        startDate: "2025-06-15T16:00:00+02:00",
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "Kulturhavn KBH",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "full-background",
      splitVertical: "full-background",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: false,
      hideLocation: false,
      hidePrice: true,
      hideUrl: true,
      freeText: "Gratis",
    },
  },
  {
    id: "kk-event-multi-day",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "md-1",
        title: "Flerdages festival",
        description:
          "Denne beskrivelse må ikke vises: hideDescription er slået til.",
        startDate: "2025-06-22T10:00:00+02:00",
        endDate: "2025-06-24T16:00:00+02:00",
        allDay: false,
        place: {
          name: "Kulturhavn KBH",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: true,
      hideLocation: false,
      hidePrice: true,
      hideUrl: true,
      freeText: "Gratis",
    },
  },
  {
    id: "kk-event-all-day",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "ad-1",
        title: "Sæsonåbning på Østerbro — æ ø å",
        startDate: "2025-06-22T00:00:00+02:00",
        allDay: true,
        place: {
          name: "Kulturhuset Indre By",
          streetAddress: "Rådhusstræde 13",
          postalCode: "1466",
          city: "København K",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: true,
      hideLocation: false,
      hidePrice: true,
      hideUrl: true,
      freeText: "Gratis",
    },
  },
  {
    id: "kk-event-rotation",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "rot-1",
        title: "Første begivenhed",
        url: "https://brugbyen.kk.dk/en",
        place: {
          name: "Kulturhavn KBH",
        },
      },
      {
        id: "rot-2",
        title: "Anden begivenhed",
        url: "https://brugbyen.kk.dk/to",
        place: {
          name: "Kulturhavn KBH",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 900,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: true,
      hideLocation: false,
      hidePrice: true,
      hideUrl: false,
      freeText: "Gratis",
      labelTitle: "Begivenhed",
      overrideUrl: "https://overstyr.example",
    },
  },
  {
    id: "kk-event-fallback",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    mediaData: {
      "/v2/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/kk-showcase-1.jpg",
        },
      },
    },
    feedData: [
      {
        id: "fb-2",
        title: "Uden eget billede",
        description:
          "Begivenheden har intet billede, så reservebilledet vises.",
        startDate: "2025-06-15T16:00:00+02:00",
        place: {
          name: "Kulturhavn KBH",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: true,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: false,
      hideLocation: false,
      hidePrice: true,
      hideUrl: true,
      freeText: "Gratis",
      fallbackImage: ["/v2/media/00000000000000000000000001"],
      overrideTitle: "",
    },
  },
  {
    id: "kk-event-logo-alt",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/kk-logo-placeholder.svg",
        },
      },
    },
    feedData: [
      {
        id: "lg-2",
        title: "Logo øverst til venstre",
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      splitHorizontal: "60-40",
      splitVertical: "40-60",
      fontSize: "font-size-m",
      hideIcons: false,
      hideLabels: false,
      hideSeparators: false,
      hideTitle: false,
      hideDescription: true,
      hideLocation: true,
      hidePrice: true,
      hideUrl: true,
      freeText: "Gratis",
      showLogo: true,
      logoSize: "logo-size-s",
      logoPosition: "logo-position-top-left",
      logoMargin: false,
    },
  },
  {
    id: "kk-event-status",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "kk-event-status-1",
        title: "Udsolgt koncert",
        startDate: "2025-06-15T16:00:00+02:00",
        endDate: "2025-06-15T19:00:00+02:00",
        status: "Udsolgt",
        place: {
          name: "Kulturhavn KBH",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
    },
  },
  {
    id: "kk-event-status-hidden",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "kk-event-status-hidden-1",
        title: "Udsolgt koncert",
        startDate: "2025-06-15T16:00:00+02:00",
        endDate: "2025-06-15T19:00:00+02:00",
        status: "Udsolgt",
        place: {
          name: "Kulturhavn KBH",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      hideStatus: true,
    },
  },
  {
    id: "kk-event-html-description",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "kk-event-html-1",
        title: "Koncert med HTML-beskrivelse",
        description: "Kort teaser der vises",
        descriptionHtml:
          '<p>Beskrivelse med <strong>fed</strong> tekst</p><img src=x onerror=alert(1)><a href="javascript:alert(1)">farligt link</a>',
        startDate: "2025-06-15T16:00:00+02:00",
        endDate: "2025-06-15T19:00:00+02:00",
        place: {
          name: "Kulturhavn KBH",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
    },
  },
  {
    id: "kk-event-html-only",
    templateData: {
      id: "01M0YY4PCVCRYAE8Q5SJ9CW4M7",
    },
    themeFile: null,
    feedData: [
      {
        id: "kk-event-html-only-1",
        title: "Koncert med lang HTML-beskrivelse",
        descriptionHtml:
          '<p>Aftenens program byder på <strong>fed</strong> musik fra flere af byens bedste orkestre, og der er rig mulighed for at møde musikerne efter koncerten.</p><p>Dørene åbner klokken seksten, og der serveres kaffe og kage i foyeren, mens publikum finder sin plads i salen.</p><img src=x onerror=alert(1)><a href="javascript:alert(1)">farligt link</a>',
        startDate: "2025-06-15T16:00:00+02:00",
        endDate: "2025-06-15T19:00:00+02:00",
        place: {
          name: "Kulturhavn KBH",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M0YY4PCVCRYAE8Q5SJ9CW4M8"],
      duration: 10000,
      descriptionMaxLength: 60,
    },
  },
  {
    id: "kk-event-list-five",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    theme: {
      logo: {
        assets: {
          uri: "/fixtures/template/images/kk-logo-placeholder.svg",
        },
      },
    },
    feedData: [
      {
        id: "l5-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        endDate: "2026-10-02T19:00:00+02:00",
        allDay: false,
        url: "https://brugbyen.kk.dk/a",
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
          streetAddress: "Brønshøj Torv 4",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "l5-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        endDate: "2026-10-02T21:00:00+02:00",
        allDay: false,
        url: "https://brugbyen.kk.dk/b",
        image: "/fixtures/template/images/kk-showcase-2.jpg",
        place: {
          name: "Nikolaj Kunsthal",
        },
        price: {
          free: false,
          text: "120 kr.",
        },
      },
      {
        id: "l5-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        endDate: "2026-10-03T15:00:00+02:00",
        allDay: false,
        url: "https://brugbyen.kk.dk/c",
        image: "/fixtures/template/images/kk-showcase-3.jpg",
        place: {
          name: "Toftegårds Plads",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "l5-d",
        title: "Børneteater uden billede",
        startDate: "2026-10-03T14:00:00+02:00",
        allDay: false,
        url: "https://brugbyen.kk.dk/d",
        place: {
          name: "Teaterhuset",
        },
        price: {
          free: false,
          text: "40 kr.",
        },
      },
      {
        id: "l5-e",
        title: "Søndagsbrunch i Havnebadet",
        startDate: "2026-10-04T11:00:00+02:00",
        endDate: "2026-10-04T13:00:00+02:00",
        allDay: false,
        url: "https://brugbyen.kk.dk/e",
        image: "/fixtures/template/images/kk-showcase-5.jpg",
        place: {
          name: "Havnebadet Islands Brygge",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      fontSize: "font-size-m",
      showLogo: true,
      logoSize: "logo-size-m",
      logoPosition: "logo-position-top-right",
      logoMargin: true,
    },
  },
  {
    id: "kk-event-list-one",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "l1-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        endDate: "2026-10-02T19:00:00+02:00",
        allDay: false,
        url: "https://brugbyen.kk.dk/a",
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
    },
  },
  {
    id: "kk-event-list-title",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lt-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        place: {
          name: "BRØK",
        },
      },
      {
        id: "lt-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-03T19:30:00+02:00",
        allDay: false,
        place: {
          name: "Nikolaj Kunsthal",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      title: "Weekendens program",
      featureFirst: "never",
    },
  },
  {
    id: "kk-event-list-merge",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lm-3",
        title: "Tredje",
        startDate: "2026-10-04T10:00:00+02:00",
        allDay: false,
      },
      {
        id: "lm-1",
        title: "Første",
        startDate: "2026-10-02T10:00:00+02:00",
        allDay: false,
      },
      {
        id: "lm-4",
        title: "Fjerde",
        startDate: "2026-10-05T10:00:00+02:00",
        allDay: false,
      },
      {
        id: "lm-1",
        title: "Første",
        startDate: "2026-10-02T10:00:00+02:00",
        allDay: false,
      },
      {
        id: "lm-2",
        title: "Anden",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
      },
    ],
    content: {
      feeds: [
        "/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3",
        "/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN4",
      ],
      duration: 10000,
      featureFirst: "never",
    },
  },
  {
    id: "kk-event-list-many",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "ln-01",
        title: "Programpunkt 01",
        startDate: "2026-10-02T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 1",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-02",
        title: "Programpunkt 02",
        startDate: "2026-10-02T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 2",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-03",
        title: "Programpunkt 03",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 3",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-04",
        title: "Programpunkt 04",
        startDate: "2026-10-03T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 4",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-05",
        title: "Programpunkt 05",
        startDate: "2026-10-04T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 5",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-06",
        title: "Programpunkt 06",
        startDate: "2026-10-04T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 6",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-07",
        title: "Programpunkt 07",
        startDate: "2026-10-05T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 7",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-08",
        title: "Programpunkt 08",
        startDate: "2026-10-05T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 8",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-09",
        title: "Programpunkt 09",
        startDate: "2026-10-06T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 9",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-10",
        title: "Programpunkt 10",
        startDate: "2026-10-06T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 10",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-11",
        title: "Programpunkt 11",
        startDate: "2026-10-07T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 11",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-12",
        title: "Programpunkt 12",
        startDate: "2026-10-07T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 12",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-13",
        title: "Programpunkt 13",
        startDate: "2026-10-08T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 13",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-14",
        title: "Programpunkt 14",
        startDate: "2026-10-08T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 14",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-15",
        title: "Programpunkt 15",
        startDate: "2026-10-09T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 15",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-16",
        title: "Programpunkt 16",
        startDate: "2026-10-09T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 16",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-17",
        title: "Programpunkt 17",
        startDate: "2026-10-10T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 17",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-18",
        title: "Programpunkt 18",
        startDate: "2026-10-10T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 18",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-19",
        title: "Programpunkt 19",
        startDate: "2026-10-11T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 19",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-20",
        title: "Programpunkt 20",
        startDate: "2026-10-11T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 20",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-21",
        title: "Programpunkt 21",
        startDate: "2026-10-12T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 21",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-22",
        title: "Programpunkt 22",
        startDate: "2026-10-12T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 22",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-23",
        title: "Programpunkt 23",
        startDate: "2026-10-13T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 23",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-24",
        title: "Programpunkt 24",
        startDate: "2026-10-13T14:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 24",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "ln-25",
        title: "Programpunkt 25",
        startDate: "2026-10-14T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Sted 25",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 8000,
      maxEvents: 20,
      featureFirst: "never",
      hideImages: true,
      hideGroupByDay: true,
    },
  },
  {
    id: "kk-event-list-feature-always",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lf-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
      },
      {
        id: "lf-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        place: {
          name: "Nikolaj Kunsthal",
        },
      },
      {
        id: "lf-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Toftegårds Plads",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "always",
    },
  },
  {
    id: "kk-event-list-featured-status",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lfs-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        status: "Udsolgt",
        place: {
          name: "BRØK",
        },
      },
      {
        id: "lfs-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        place: {
          name: "Nikolaj Kunsthal",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "always",
    },
  },
  {
    id: "kk-event-list-featured-nodate",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lfn-a",
        title: "Repair Café Brønshøj",
        allDay: false,
        place: {
          name: "BRØK",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "always",
    },
  },
  {
    id: "kk-event-list-feature-never",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lv-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
      },
      {
        id: "lv-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        place: {
          name: "Nikolaj Kunsthal",
        },
      },
      {
        id: "lv-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Toftegårds Plads",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
    },
  },
  {
    id: "kk-event-list-fallback",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    mediaData: {
      "/v2/media/00000000000000000000000001": {
        assets: {
          uri: "/fixtures/template/images/mountain1.jpeg",
        },
      },
    },
    feedData: [
      {
        id: "lb-a",
        title: "Med eget billede",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
      },
      {
        id: "lb-b",
        title: "Uden eget billede",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        place: {
          name: "Toftegårds Plads",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
      fallbackImage: ["/v2/media/00000000000000000000000001"],
    },
  },
  {
    id: "kk-event-list-qr",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lq-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        url: "https://brugbyen.kk.dk/a",
        place: {
          name: "BRØK",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "lq-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        url: "https://brugbyen.kk.dk/b",
        place: {
          name: "Nikolaj Kunsthal",
        },
        price: {
          free: false,
          text: "120 kr.",
        },
      },
      {
        id: "lq-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        url: "https://brugbyen.kk.dk/c",
        place: {
          name: "Toftegårds Plads",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
      showQrCode: true,
      freeText: "Fri entré",
    },
  },
  {
    id: "kk-event-list-hide-header",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lh-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "lh-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-2.jpg",
        place: {
          name: "Nikolaj Kunsthal",
        },
        price: {
          free: false,
          text: "120 kr.",
        },
      },
      {
        id: "lh-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-3.jpg",
        place: {
          name: "Toftegårds Plads",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
      hideHeader: true,
    },
  },
  {
    id: "kk-event-list-hide-header-date",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lh-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "lh-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-2.jpg",
        place: {
          name: "Nikolaj Kunsthal",
        },
        price: {
          free: false,
          text: "120 kr.",
        },
      },
      {
        id: "lh-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-3.jpg",
        place: {
          name: "Toftegårds Plads",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
      hideHeaderDate: true,
    },
  },
  {
    id: "kk-event-list-hide-group",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lh-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "lh-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-2.jpg",
        place: {
          name: "Nikolaj Kunsthal",
        },
        price: {
          free: false,
          text: "120 kr.",
        },
      },
      {
        id: "lh-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-3.jpg",
        place: {
          name: "Toftegårds Plads",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
      hideGroupByDay: true,
    },
  },
  {
    id: "kk-event-list-hide-images",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lh-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "lh-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-2.jpg",
        place: {
          name: "Nikolaj Kunsthal",
        },
        price: {
          free: false,
          text: "120 kr.",
        },
      },
      {
        id: "lh-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-3.jpg",
        place: {
          name: "Toftegårds Plads",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
      hideImages: true,
    },
  },
  {
    id: "kk-event-list-hide-place",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lh-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "lh-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-2.jpg",
        place: {
          name: "Nikolaj Kunsthal",
        },
        price: {
          free: false,
          text: "120 kr.",
        },
      },
      {
        id: "lh-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-3.jpg",
        place: {
          name: "Toftegårds Plads",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
      hidePlace: true,
    },
  },
  {
    id: "kk-event-list-hide-time",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lh-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "lh-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-2.jpg",
        place: {
          name: "Nikolaj Kunsthal",
        },
        price: {
          free: false,
          text: "120 kr.",
        },
      },
      {
        id: "lh-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-3.jpg",
        place: {
          name: "Toftegårds Plads",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
      hideTime: true,
    },
  },
  {
    id: "kk-event-list-hide-price",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "lh-a",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T16:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-1.jpg",
        place: {
          name: "BRØK",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
      {
        id: "lh-b",
        title: "Koncert: Københavns Drengekor",
        startDate: "2026-10-02T19:30:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-2.jpg",
        place: {
          name: "Nikolaj Kunsthal",
        },
        price: {
          free: false,
          text: "120 kr.",
        },
      },
      {
        id: "lh-c",
        title: "Loppemarked på Toftegårds Plads",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
        image: "/fixtures/template/images/kk-showcase-3.jpg",
        place: {
          name: "Toftegårds Plads",
        },
        price: {
          free: true,
          text: "Gratis",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
      hidePrice: true,
    },
  },
  {
    id: "kk-event-list-picked",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feed: {
      configuration: {
        eventIds: ["lp-3", "lp-1", "lp-2"],
      },
    },
    feedData: [
      {
        id: "lp-3",
        title: "Valgt tredje",
        startDate: "2026-10-04T10:00:00+02:00",
        allDay: false,
      },
      {
        id: "lp-1",
        title: "Valgt første",
        startDate: "2026-10-02T10:00:00+02:00",
        allDay: false,
      },
      {
        id: "lp-2",
        title: "Valgt anden",
        startDate: "2026-10-03T10:00:00+02:00",
        allDay: false,
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      featureFirst: "never",
    },
  },
  {
    id: "kk-event-list-empty",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
    },
  },
  {
    id: "kk-event-list-status",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "kk-event-list-status-a",
        title: "Koncert med få billetter",
        startDate: "2026-10-02T16:00:00+02:00",
        endDate: "2026-10-02T19:00:00+02:00",
        allDay: false,
        status: "Få billetter",
        place: {
          name: "BRØK",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
    },
  },
  {
    id: "kk-event-list-status-hidden",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "kk-event-list-status-hidden-a",
        title: "Koncert med få billetter",
        startDate: "2026-10-02T16:00:00+02:00",
        endDate: "2026-10-02T19:00:00+02:00",
        allDay: false,
        status: "Få billetter",
        place: {
          name: "BRØK",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
      hideStatus: true,
    },
  },
  {
    id: "kk-event-list-long-title",
    templateData: {
      id: "01M3V8GSS4582VV2F0Y30V3FN2",
    },
    themeFile: null,
    darkModeEnabled: false,
    feedData: [
      {
        id: "kk-event-list-long-title-a",
        title:
          "Et meget langt arrangementsnavn der fortsætter og fortsætter langt ud over hvad en enkelt række i listen kan rumme på skærmen",
        startDate: "2026-10-02T16:00:00+02:00",
        endDate: "2026-10-02T19:00:00+02:00",
        allDay: false,
        place: {
          name: "BRØK",
        },
      },
      {
        id: "kk-event-list-long-title-b",
        title: "Repair Café Brønshøj",
        startDate: "2026-10-02T19:30:00+02:00",
        endDate: "2026-10-02T21:00:00+02:00",
        allDay: false,
        place: {
          name: "Nikolaj Kunsthal",
        },
      },
    ],
    content: {
      feeds: ["/v2/feeds/01M3V8GSS4582VV2F0Y30V3FN3"],
      duration: 10000,
    },
  },
];

export default slideFixtures;
