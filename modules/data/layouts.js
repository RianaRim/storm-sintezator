'use strict'
// Раскладка рисунков внутри общих SVG из макета (шторм.svg, дождь.svg, ветер.svg).
// x, y, w, h — позиция и размер каждого рисунка в «координатах макета»;
// width и height — размер всей композиции. Всё это потом переводится в проценты.
Object.defineProperty(exports, '__esModule', { value: true })
exports.gusts = exports.drops = exports.clouds = void 0
// 11 облаков шторма
exports.clouds = {
  width: 3263.0,
  height: 1465.0,
  items: [
    {
      file: 'cloud-2.svg',
      x: 1715.3,
      y: 90.9,
      w: 867.0,
      h: 740.0
    },
    {
      file: 'cloud-11.svg',
      x: 1554.8,
      y: 670.1,
      w: 898.0,
      h: 681.0
    },
    {
      file: 'cloud-9.svg',
      x: 458.2,
      y: 156.3,
      w: 880.0,
      h: 783.0
    },
    {
      file: 'cloud-1.svg',
      x: 2415.4,
      y: 566.7,
      w: 483.0,
      h: 718.0
    },
    {
      file: 'cloud-6.svg',
      x: 0.0,
      y: 618.0,
      w: 849.0,
      h: 740.0
    },
    {
      file: 'cloud-8.svg',
      x: 1182.4,
      y: 772.7,
      w: 443.0,
      h: 512.0
    },
    {
      file: 'cloud-7.svg',
      x: 785.6,
      y: 905.9,
      w: 410.0,
      h: 375.0
    },
    {
      file: 'cloud-3.svg',
      x: 1309.6,
      y: 268.7,
      w: 518.0,
      h: 545.0
    },
    {
      file: 'cloud-4.svg',
      x: 2871.0,
      y: 914.2,
      w: 392.0,
      h: 378.0
    },
    {
      file: 'cloud-10.svg',
      x: 973.6,
      y: 34.6,
      w: 390.0,
      h: 371.0
    },
    {
      file: 'cloud-5.svg',
      x: 69.9,
      y: 328.4,
      w: 531.0,
      h: 545.0
    }
  ]
}
// 38 капель дождя
exports.drops = {
  width: 3067.0,
  height: 1650.0,
  items: [
    {
      file: 'drop-01.svg',
      x: 400.5,
      y: 6.7,
      w: 128.8,
      h: 132.9
    },
    {
      file: 'drop-02.svg',
      x: 449.4,
      y: 128.5,
      w: 142.0,
      h: 187.5
    },
    {
      file: 'drop-03.svg',
      x: 799.6,
      y: 31.3,
      w: 98.3,
      h: 122.1
    },
    {
      file: 'drop-04.svg',
      x: 545.9,
      y: 292.7,
      w: 248.3,
      h: 421.3
    },
    {
      file: 'drop-05.svg',
      x: 895.0,
      y: 235.2,
      w: 108.4,
      h: 163.1
    },
    {
      file: 'drop-06.svg',
      x: 970.8,
      y: 429.3,
      w: 131.7,
      h: 222.7
    },
    {
      file: 'drop-07.svg',
      x: 1269.4,
      y: 64.1,
      w: 117.1,
      h: 166.4
    },
    {
      file: 'drop-08.svg',
      x: 1295.1,
      y: 251.8,
      w: 351.5,
      h: 674.9
    },
    {
      file: 'drop-09.svg',
      x: 1295.5,
      y: 459.6,
      w: 107.0,
      h: 155.8
    },
    {
      file: 'drop-10.svg',
      x: 149.3,
      y: 475.3,
      w: 283.5,
      h: 421.1
    },
    {
      file: 'drop-11.svg',
      x: 692.2,
      y: 668.7,
      w: 125.1,
      h: 160.9
    },
    {
      file: 'drop-12.svg',
      x: 1094.0,
      y: 787.8,
      w: 96.8,
      h: 124.4
    },
    {
      file: 'drop-13.svg',
      x: 1618.9,
      y: 604.7,
      w: 214.4,
      h: 378.5
    },
    {
      file: 'drop-14.svg',
      x: 1520.5,
      y: 719.0,
      w: 93.0,
      h: 140.5
    },
    {
      file: 'drop-15.svg',
      x: 1704.0,
      y: 260.2,
      w: 120.3,
      h: 173.8
    },
    {
      file: 'drop-16.svg',
      x: 1960.2,
      y: 245.5,
      w: 99.0,
      h: 146.4
    },
    {
      file: 'drop-17.svg',
      x: 737.0,
      y: 918.1,
      w: 201.2,
      h: 360.7
    },
    {
      file: 'drop-18.svg',
      x: 1963.3,
      y: 521.2,
      w: 140.3,
      h: 235.2
    },
    {
      file: 'drop-19.svg',
      x: 2316.0,
      y: 262.8,
      w: 123.4,
      h: 198.7
    },
    {
      file: 'drop-20.svg',
      x: 2631.4,
      y: 200.5,
      w: 74.8,
      h: 110.2
    },
    {
      file: 'drop-21.svg',
      x: 2229.4,
      y: 614.8,
      w: 301.6,
      h: 517.9
    },
    {
      file: 'drop-22.svg',
      x: 2108.9,
      y: 727.8,
      w: 154.1,
      h: 243.3
    },
    {
      file: 'drop-23.svg',
      x: 1819.5,
      y: 902.4,
      w: 105.1,
      h: 136.5
    },
    {
      file: 'drop-24.svg',
      x: 1870.9,
      y: 1064.3,
      w: 177.4,
      h: 296.7
    },
    {
      file: 'drop-25.svg',
      x: 1515.1,
      y: 1100.2,
      w: 89.6,
      h: 108.9
    },
    {
      file: 'drop-26.svg',
      x: 1160.8,
      y: 1046.3,
      w: 111.7,
      h: 164.5
    },
    {
      file: 'drop-27.svg',
      x: 649.5,
      y: 1350.2,
      w: 80.2,
      h: 83.6
    },
    {
      file: 'drop-28.svg',
      x: 0.0,
      y: 1001.0,
      w: 129.2,
      h: 171.5
    },
    {
      file: 'drop-29.svg',
      x: 392.9,
      y: 789.7,
      w: 135.8,
      h: 176.5
    },
    {
      file: 'drop-30.svg',
      x: 1759.9,
      y: 1435.4,
      w: 109.0,
      h: 132.6
    },
    {
      file: 'drop-31.svg',
      x: 2111.3,
      y: 1230.2,
      w: 108.8,
      h: 160.3
    },
    {
      file: 'drop-32.svg',
      x: 2682.5,
      y: 403.2,
      w: 220.0,
      h: 405.3
    },
    {
      file: 'drop-33.svg',
      x: 2977.5,
      y: 323.6,
      w: 89.3,
      h: 110.2
    },
    {
      file: 'drop-34.svg',
      x: 2751.3,
      y: 749.3,
      w: 145.4,
      h: 221.6
    },
    {
      file: 'drop-35.svg',
      x: 2500.7,
      y: 909.0,
      w: 115.1,
      h: 137.9
    },
    {
      file: 'drop-36.svg',
      x: 1633.0,
      y: -0.0,
      w: 121.8,
      h: 181.3
    },
    {
      file: 'drop-37.svg',
      x: 937.8,
      y: 1318.7,
      w: 225.6,
      h: 330.4
    },
    {
      file: 'drop-38.svg',
      x: 1372.0,
      y: 1325.3,
      w: 152.2,
      h: 251.9
    }
  ]
}
// 7 порывов ветра
exports.gusts = {
  width: 5221.0,
  height: 1343.0,
  items: [
    {
      file: 'wind-6.svg',
      x: 133.3,
      y: 260.9,
      w: 4005.0,
      h: 480.0
    },
    {
      file: 'wind-5.svg',
      x: 1757.1,
      y: 159.8,
      w: 2260.0,
      h: 673.0
    },
    {
      file: 'wind-7.svg',
      x: 2287.3,
      y: 297.4,
      w: 2671.0,
      h: 1045.0
    },
    {
      file: 'wind-1.svg',
      x: 0.0,
      y: 2.8,
      w: 3657.0,
      h: 292.0
    },
    {
      file: 'wind-3.svg',
      x: 2771.4,
      y: 578.7,
      w: 2450.0,
      h: 686.0
    },
    {
      file: 'wind-2.svg',
      x: 393.9,
      y: 995.3,
      w: 1584.0,
      h: 208.0
    },
    {
      file: 'wind-4.svg',
      x: 3977.7,
      y: 0.0,
      w: 810.0,
      h: 145.0
    }
  ]
}
