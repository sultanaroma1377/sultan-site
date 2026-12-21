import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { UserHeader } from "@/components/UserHeader";
import { UserFooter } from "@/components/UserFooter";
import { BrandName } from "@/components/BrandName";
import { HeroCarousel } from "@/components/HeroCarousel";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import { RepublicBottle } from '@/components/RepublicBottle';
import { selectedBottle, senderName } from '@/lib/bottle-sharing';
// Bundled file, not a Lovable CDN pointer: the Netlify copy of the site cannot serve CDN pointer URLs.
import homeBackground from "@/assets/home-background.jpg";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { bottle?: string; sender?: string } => ({
    ...(search['bottle'] === 'republic' ? { bottle: 'republic' } : {}),
    ...(senderName(search['sender']) ? { sender: senderName(search['sender']) } : {}),
  }),
  component: Storefront,
  head: () => ({
    meta: [
      { title: "SULTAN AL MISK — Perfumes" },
      { name: "description", content: "Explore perfumes from SULTAN AL MISK." },
      { property: "og:title", content: "SULTAN AL MISK — Perfumes" },
      { property: "og:description", content: "Explore perfumes from SULTAN AL MISK." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});

type TH = typeof import("three");

// The Sultan Al-Misk logo as vector curves (traced from the artwork, 20 shapes, y points down).
// It is drawn straight from this data, so no image file is needed anywhere.
const LOGO_W = 1341;
const LOGO_H = 1705;
const LOGO_PATH =
  "M544.5 1701.1C541.8 1700.1 534.8 1697.1 529 1694.5C510.3 1686 494.5 1681.9 486.4 1683.5C476.3 1685.3 490.7 1677.2 502.5 1674.3L509.5 1672.6L505.7 1671.1L501.9 1669.7L502.2 1624.6C502.5 1580.5 502.5 1579.4 504.7 1575.4C507.6 1570 513.6 1564.7 519.4 1562.5C525.1 1560.3 525.5 1560.6 523.3 1565.6C521.7 1569.2 521.5 1573.9 521.5 1619.5C521.5 1676.9 520.9 1673.4 530.4 1676.3C533.5 1677.3 540 1679.9 544.8 1682.2C557.5 1688.1 563.6 1690 569.9 1690L575.5 1690.1L570.6 1694.6C561.3 1703.1 554.7 1704.7 544.5 1701.1ZM931.5 1696.1C925.4 1693 920.4 1687.3 906.9 1668C886.2 1638.4 884.3 1636 879.7 1633.9C872.1 1630.5 872.3 1630.2 871.8 1646.8C871.4 1663.4 870.3 1666.8 864.2 1670.3C860.9 1672.2 844 1674.1 844 1672.6C844 1672.2 845.3 1670.8 846.9 1669.4C852.3 1664.9 852.5 1663.3 852.5 1617C852.5 1570.6 852.3 1568.8 846.9 1564.8C842.2 1561.3 843.3 1560.7 852.5 1561.2C862.2 1561.9 866.4 1563.8 869.5 1569C871.3 1572.2 871.5 1574.5 871.8 1598.8C872.1 1618.8 872.5 1625 873.4 1625C874.1 1625 876.8 1623.6 879.4 1621.9C886.8 1617 894.8 1605.1 898 1594.3C899.2 1590.3 899.7 1589.9 911.1 1584C924.7 1577 924.2 1576.8 921.5 1589.2C917.4 1608.8 908 1619 888.6 1625.2L878.5 1628.5L887.2 1629.2C903.1 1630.4 905.2 1632.1 923.3 1657.7C930.2 1667.5 937.7 1677.7 940.1 1680.4C944.9 1685.8 952.3 1691 955.3 1691C958.2 1691 956.8 1693.3 952.4 1695.5C946.6 1698.4 936.6 1698.7 931.5 1696.1ZM386.2 1687.8C392.1 1682.2 392.9 1679.6 399 1644.5C406.2 1602.9 406.8 1601 414 1591.4C419.5 1584.1 434 1574.8 429.8 1581.2C427.2 1585.2 425 1593.4 422.5 1608.1C419.6 1624.7 419.4 1628 421.2 1626.2C422 1625.4 425.9 1625 432.2 1625C443.2 1625 443.9 1625.6 439.4 1630.9C436.9 1633.9 436.6 1634 428 1634C423.1 1634 418.9 1634.4 418.5 1634.9C418.2 1635.5 416.4 1644.4 414.6 1654.7C410.8 1676.2 408.4 1682.2 401.9 1686.9C397.9 1689.9 390.6 1692 384.8 1692L381.7 1692L386.2 1687.8ZM691 1691.1C681.8 1688.3 675.1 1682.3 671.8 1674.1C669.6 1668.6 669.5 1667.4 669.2 1624.5L668.8 1580.5L659.6 1610.5C652.9 1632.1 649.9 1640.6 648.7 1640.8C645.9 1641.4 639.4 1639.1 635.2 1636C629.7 1632 627.3 1627 620.5 1605C617.3 1594.8 614.4 1586.1 613.9 1585.5C612.8 1584.4 612.8 1653.6 613.9 1660.3C614.4 1663.1 615.5 1665.6 616.6 1666.5C618.4 1667.8 618.2 1668 613.7 1670C606.4 1673.2 602.9 1673.5 600 1671.2L597.5 1669.2L597 1620.8C596.5 1568.1 596.6 1568.9 590.5 1564.2C589.1 1563.1 588 1561.9 588 1561.6C588 1560.3 612.1 1561 615.3 1562.4C622.6 1565.5 626.4 1572.8 632.5 1595.6C637.2 1612.9 640.5 1621.4 643.9 1624.4C645.8 1626.1 645.9 1626.1 646.9 1622.3C647.5 1620.2 652 1605.7 656.9 1590L665.7 1561.5L671.6 1561.6C674.9 1561.6 678.9 1562.4 680.6 1563.3C686.7 1566.5 686.8 1566.8 687.3 1618.5C687.9 1673.9 688.9 1682 695.8 1689.2L698.4 1692L695.9 1691.9C694.6 1691.9 692.4 1691.5 691 1691.1ZM776.2 1673.5C768.2 1672.1 759.7 1667.8 756.6 1663.7C754.4 1660.8 754 1651.2 756 1650C756.7 1649.6 759.4 1651.5 762.4 1654.5C771.6 1663.7 785.8 1669.2 794.3 1666.9C799.3 1665.6 804.5 1660.4 805.4 1655.9C807.1 1647.3 802.3 1641.1 781.2 1624.7C759.4 1607.8 755 1601.9 755 1589.9C755.1 1568.7 778.4 1556.7 808.6 1562.5C817.4 1564.2 823.6 1566.9 827.1 1570.6L829.5 1573.1L825 1581.6C820.2 1590.5 819.5 1591.2 818.5 1588C817.2 1584 810.2 1576.4 805.4 1573.8C793.1 1567.1 782.1 1570.4 779.1 1581.6C776.4 1591.9 782.4 1599.9 805.1 1615.6C826.1 1630.1 830.5 1636 829.8 1648.5C829.5 1654.7 829.1 1656.2 825.9 1660.5C817.9 1671.8 797 1677.3 776.2 1673.5ZM463.3 1671.4C456.9 1668.2 454.3 1661 448 1629.8C438.7 1584.4 433.8 1571.1 424.7 1566.3C421.6 1564.8 411.2 1564.9 403.8 1566.6C401.7 1567.1 401 1566.9 401 1565.7C401 1563.8 414.9 1560.4 426.5 1559.4C449.1 1557.6 454.5 1566.2 466.5 1623.4C473.1 1654.7 475.9 1661.3 483.8 1664.6C485.5 1665.4 487 1666.3 487 1666.6C487 1666.9 484.4 1668.2 481.3 1669.6C473.8 1672.9 467.5 1673.6 463.3 1671.4ZM724 1671.3C721.9 1670.2 719.7 1667.9 718.5 1665.5C716.6 1661.7 716.5 1659.2 716.2 1611.1L715.9 1560.7L720.5 1561.3C726.7 1562.2 730.6 1564.4 732.7 1568.3C734.3 1571.2 734.6 1576 735.1 1617C735.4 1642 735.7 1662.7 735.8 1662.8C735.9 1663 737.3 1664.5 739 1666L742 1668.8L738.2 1670.3C731.5 1673 727.8 1673.2 724 1671.3ZM647.5 1499.3C636.6 1497.6 615.4 1489.8 591.2 1478.6C541.1 1455.4 512 1447.5 482.4 1449.3C467 1450.3 467.1 1448.4 482.8 1440.2C500.6 1430.9 519.3 1424.7 534.3 1423.2L541.5 1422.5L531.2 1418.6L521 1414.8L521 1303.6C521 1180.4 520.8 1184.9 527.6 1171.1C534 1158.1 547.8 1146.6 565.2 1139.6C579 1134.1 579.9 1134.6 575.5 1145.6C569.4 1160.8 569.7 1154.6 569.3 1283.6C568.9 1412.2 568.8 1409.9 574.5 1421.5L576.9 1426.6L587.9 1429.7C601.6 1433.7 614 1438.7 634.8 1448.4C666.9 1463.5 676 1466.3 693.7 1466.4C700.4 1466.5 706.1 1466.8 706.4 1467.1C708.3 1469 681.6 1490.1 670.5 1495.5C663.4 1499 654.6 1500.5 647.5 1499.3ZM828 1469.4C828 1468.2 829.6 1466.7 832.6 1465.1C838.1 1462.1 846.2 1453.4 849.5 1446.9C854.7 1436.7 858.4 1420.3 867 1369.5C878 1304.7 886.2 1260.1 888.5 1252.5C894.8 1231.7 908.9 1209.8 924 1197.5C931.4 1191.5 946.5 1182 948.7 1182C951.3 1182 951.1 1184.8 948.1 1189.5C944.3 1195.5 939.4 1209 936.9 1220.3C934.8 1230 923 1301.7 923 1304.7C923.1 1306.3 923.2 1306.3 924.3 1304.9C927.7 1300.5 930.7 1300 956.6 1300L981.2 1300L980.5 1302.8C979.5 1307.1 975.1 1314.2 971 1318.1C965.7 1323.2 961.3 1324 938.8 1324L919.4 1324L912.6 1363.2C908.9 1384.8 904.7 1407.5 903.4 1413.5C895.7 1449.2 873.7 1468.4 837.8 1470.7C828.6 1471.3 828 1471.2 828 1469.4ZM76.5 1423.4C55.2 1420.5 46.5 1418.5 35.6 1414.1C19.6 1407.7 7.7 1397.7 4.4 1387.8C3.2 1383.9 2.9 1380.7 3.3 1374.6C4 1364.7 5.3 1360.6 8.5 1359.2C10.7 1358.2 11.2 1358.5 14.4 1362.9C22.6 1374.1 41.2 1389.5 54.8 1396.4C70.2 1404.2 90.1 1407.8 102.1 1405C123.7 1400 137.9 1379.1 132.5 1360.4C127.2 1341.9 117.2 1331.6 70.5 1296C32.5 1267 21.9 1257.2 13.1 1242.6C-0.1 1220.6 -0.3 1194.9 12.8 1174.9C30.7 1147.6 64.9 1134 115.5 1134C148.6 1134 173.9 1141.3 189.3 1155.2L195.1 1160.5L184.2 1181C178.2 1192.3 172.6 1202.8 171.8 1204.4L170.3 1207.3L167.7 1201.6C160.2 1185.2 144.5 1168.7 129.6 1161.5C102.7 1148.5 78.8 1153.5 69 1174.2C61.2 1190.6 63.6 1206.3 76.5 1224.5C84.5 1235.7 96.3 1245.7 129 1268.7C165.7 1294.6 172 1299.7 180.6 1310.4C192.5 1325.2 197 1336.9 197 1353C197 1388.7 170.4 1412.3 119.8 1421.6C111.8 1423.1 82.7 1424.3 76.5 1423.4ZM301.2 1422.5C277.6 1417.3 261.5 1399.5 255.3 1371.5C253.9 1365.6 253.6 1349.8 253 1268.5C252.3 1164.2 252.4 1166.6 246.6 1155.2C244 1150.1 236.7 1142.7 233.1 1141.5C231.7 1141.1 231 1140 231 1138.4L231 1136L243.2 1136C272.6 1136.1 285.9 1140.6 294.1 1153.2C301.5 1164.8 301.4 1162.5 302 1262.5C302.6 1349.5 302.6 1351.7 304.7 1359.2C308.9 1374.2 315.9 1384 325.2 1388C333.4 1391.5 344.4 1390.6 354.7 1385.5C368.8 1378.5 382.5 1362.5 389.7 1344.5L392.5 1337.5L392.8 1236.8C393 1142.1 393.2 1136 394.8 1136C395.7 1136 400.6 1136.6 405.7 1137.4C420.9 1139.7 430 1145.1 435.4 1155C441.7 1166.5 441.3 1160.3 442 1279.5C442.5 1364.6 442.9 1389.4 443.9 1392.5C446.4 1400.2 449.9 1405.1 454.6 1407.1C460.4 1409.7 460.2 1411.5 453.7 1414.4C430.7 1424.5 414.2 1424 404.3 1412.6C398.8 1406.4 395 1392.4 393.4 1372.6L392.8 1364.7L390.7 1368.1C380.5 1384.8 366.9 1400.4 355.4 1408.6C337.9 1421.1 318.1 1426.1 301.2 1422.5ZM1327.5 1423C1299.2 1419.3 1276.1 1403.3 1259.6 1376.1C1257.1 1371.9 1237.6 1332.5 1216.4 1288.5C1195.2 1244.5 1177.4 1208.1 1176.9 1207.6C1175.7 1206.3 1175.8 1381.3 1177 1390.9C1178.2 1399.9 1180.5 1404.1 1184.8 1405.4C1190.9 1407.1 1189 1409.4 1177 1414.5C1152.1 1425 1136.7 1424.2 1130.8 1412.2L1128.5 1407.5L1127.9 1291C1127.4 1188.5 1127.2 1173.7 1125.7 1167.8C1122.6 1154.8 1117.8 1147.3 1109.4 1142.4C1106.6 1140.8 1105 1139.1 1105 1137.9C1105 1136.1 1106.1 1136 1128.3 1136C1154.2 1136 1159.3 1136.8 1168.9 1142.2C1176.6 1146.6 1187.6 1157.8 1194.4 1168.3C1197.6 1173.1 1220.6 1218.1 1245.6 1268.3L1291 1359.5L1291 1247.8C1291 1142 1291.1 1136 1292.8 1136C1293.7 1136 1298.6 1136.6 1303.7 1137.4C1319.4 1139.8 1328.1 1145.1 1333.9 1156C1340 1167.4 1339.9 1165.2 1340 1300.8L1340 1424L1336.8 1423.9C1335 1423.8 1330.8 1423.4 1327.5 1423ZM1041.3 1421.1C1032.1 1418.7 1022.6 1409.8 1017.4 1398.6C1011.7 1386.2 1003.6 1354.6 995.9 1315.3C974.6 1205.5 960.8 1165.9 939.2 1152.2C927.3 1144.6 907.3 1144 882.6 1150.5C875.8 1152.3 876.3 1152.4 875.8 1148.5C875.5 1145.6 875.7 1145.4 883.9 1142.7C908.9 1134.3 946.7 1129.3 965.2 1132C985.6 1134.9 996.2 1144.5 1009.5 1172.2C1020.2 1194.7 1025.8 1214.6 1039.5 1279C1052.2 1339.2 1053.9 1346.3 1058.2 1360C1065.7 1383.6 1071.9 1393.3 1083.2 1398.9C1086.6 1400.6 1090.1 1402 1091 1402C1092.9 1402 1095 1403.9 1095 1405.6C1095 1407.4 1082.4 1413.6 1070.7 1417.5C1059.6 1421.2 1047.5 1422.7 1041.3 1421.1ZM688 1419.1C688 1417.9 688.5 1417 689.1 1417C691.5 1417 699 1410.8 701.9 1406.3C709.9 1394.2 710.9 1381.9 711 1295.5C711 1232.2 711.2 1229.5 716.8 1217.6C722.7 1205.2 732.7 1195.8 748.5 1187.7L756.5 1183.6L742 1181.4C691.1 1173.6 658.9 1174.3 630.1 1184C614.8 1189.2 616.1 1183.8 634 1168.5C672.5 1135.5 707.7 1128.1 774.1 1139.1C807.1 1144.6 830.7 1144.2 844.8 1138C853.5 1134.1 852.2 1138.1 837.9 1159.5C822.5 1182.6 814.9 1186.4 784.3 1185.8C774.7 1185.7 767.7 1186 767.1 1186.5C765.8 1188 763.1 1195.7 761.3 1203.5C759.9 1209.6 759.6 1221.8 759.1 1299.5C758.5 1386.1 758.4 1388.7 756.4 1394.6C752.2 1406.8 745.3 1413.8 732.9 1418.1C727.4 1420.1 723.9 1420.4 707.2 1420.8C688.2 1421.2 688 1421.2 688 1419.1ZM808.5 760.9C801 757 791.5 749.5 785.2 742.5L780.5 737.1L769 739.6C750.8 743.5 723.3 748 715.8 748.3C708 748.5 706.7 747.6 707.6 742.4C707.9 740.6 707.8 739 707.3 738.7C706.9 738.4 700.4 740 693 742.2C685.6 744.3 676.2 746.4 672.2 746.7L664.8 747.3L665.2 742.9C665.4 739.5 665.2 738.5 664 738.6C663.2 738.7 654.3 740.4 644.3 742.3C622.1 746.7 609.3 748.6 608.4 747.7C608 747.3 608.2 744.9 608.7 742.3C609.3 739.6 609.7 737.3 609.5 737.1C609.3 736.9 606 737.5 602.3 738.4C591.9 741 549 748.7 549 748.1C548.9 744.9 546 721.6 545.6 721.3C545.4 721.1 541.1 723.9 536.2 727.7C522.5 738.1 514.2 742.4 494 749.4C468.7 758.2 458.8 760.2 442.5 760.2C397.7 760.2 376.2 740 384.9 706.2C396.2 662.2 424.8 634.1 473 619.7C490.3 614.5 492.5 614.3 494.6 617.5C497.5 621.9 502.1 639 502.2 645.6C502.3 655.2 495.8 669.4 484.6 684.3C480.5 689.8 478.4 691.7 473.5 694C459.4 700.6 427 707.4 427 703.7C427 700.8 432 686.6 434.8 681.5C437.3 676.8 437.9 676.4 443 675.2C458.1 671.8 469 668.6 474 666.2L479.5 663.5L479.4 658C479.1 649.1 477.9 647 472.8 647C464.8 647 442.3 654.8 420.2 665.2C412.6 668.8 403.5 677.3 400.6 683.4C397.9 689.2 397.3 699 399.4 704.4C401.5 709.8 408.9 717 415.4 719.9C428.5 725.7 452 726.4 480.5 722C513.2 716.9 532.3 709.9 542 699.4L546.3 694.8L545.6 684.6C544.4 667 543.1 642.7 543 636.4C543 630.4 543.1 630.2 550.4 620.4C555.7 613.2 558.2 608.9 559.5 604.5C560.4 601.2 563 594.3 565.2 589.2C569.3 579.9 569.3 579.8 578.9 572.6C597.3 558.7 616 547.4 626.8 543.6L631 542.1L631 544.9C631 548.4 628.3 557.6 626.2 560.9C622.5 567.1 615.4 572.8 598.5 583.5C576.2 597.6 564 607.1 564 610.3C564.1 620.1 571.1 712.5 571.9 713.3C574 715.4 623 705.6 637.2 700.2C642.8 698 647.8 696.6 648.2 696.9C648.6 697.3 647.6 700.8 645.9 704.8C644.3 708.8 643.2 712.5 643.5 713C644.7 715 654.2 714 663.3 711C671.3 708.3 678.9 704.5 691.2 697.1C696.2 694.1 696.7 695.6 693.4 704.6C691.9 708.7 691 712.3 691.3 712.7C693.5 714.8 715.2 706.1 725.6 698.9C728 697.3 730.1 696.4 730.4 696.8C730.7 697.3 730 700.5 729 703.9C727.9 707.4 727 711.5 727 713.1C727 715.8 727.3 716 730.6 716C735.3 716 756.1 712.5 767 709.8C778.6 707 787.6 703.3 789.4 700.6C790.2 699.3 792.2 697.7 793.8 697.1C796.7 695.9 797.3 696.1 804.5 701C815 708.1 825.6 712.9 833.4 714.3C843.5 716 878.1 710.5 883.9 706.2C888.5 702.8 888.5 703.1 886.6 664L884.8 627L887.5 623.4C889 621.4 893.4 616.6 897.3 612.7L904.3 605.5L905.1 610.5C905.5 613.2 906.3 626.3 907 639.5C907.6 652.7 908.7 670.4 909.5 678.8C911.1 696.2 911.2 695.5 903.1 712.3C897.8 723.3 892.7 730.6 888.2 733.9C883.8 737 869.7 740.7 851.2 743.6C842 745 833.5 746.4 832.3 746.6C830.8 746.9 828.4 749.5 825.4 754C821 760.7 817.7 764 815.5 764C815 764 811.8 762.6 808.5 760.9ZM936.6 726.2C935.8 702.3 934.5 678.4 932.4 650.7L930.9 629.9L940.6 619.4C945.9 613.6 950.5 609.2 950.9 609.5C952 610.7 958 718.4 957 721.2C954.8 727.9 941 746 938.1 746C937.7 746 937 737.1 936.6 726.2ZM80.5 614.3C25.8 609.7 5.4 588.3 0.8 530.7C-0.6 513 0.5 500.6 5 481.9C24.4 402.2 68.1 320.8 128.3 252.2C138.2 240.9 138.3 240.8 141.9 241.5C154.6 243.8 185.7 265.3 194.4 277.8L197.2 281.9L193.9 287.7C184.2 304.8 163.2 332.7 148.2 348.2L137.7 359L132.1 355.9C129 354.2 120.6 349 113.4 344.4C106.2 339.8 99.6 335.8 98.8 335.5C96.5 334.6 68.8 367.5 64.2 376.5C57.1 390.5 44.8 444.6 44.7 462.5C44.5 494 63.8 512.8 102.1 518C121.9 520.7 156.6 518.8 182.2 513.5C224.3 504.9 273.9 482.6 283.7 468.1C286.5 463.9 286.8 455.7 284.4 441.2C280.6 417.2 270.8 397.5 252.5 377.3L246 370.1L249.7 360.8C257.8 340.5 279.8 299.8 287 291.7L289.7 288.7L293.3 290.8C305.6 298.5 327.3 336.5 335.6 364.9C340.6 382.1 337.5 415.8 328.5 443.5C308.1 505.9 251.5 567.6 188.2 596.3C155.6 611.1 117.7 617.5 80.5 614.3ZM1215.6 503.4C1214.3 498.5 1222.9 476.1 1236.5 449.1C1245.4 431.1 1252.1 416 1251.5 415.1C1249.1 411.1 1227.7 415 1186.7 426.9C1175.3 430.2 1159.8 434.1 1152.2 435.5C1144.7 436.9 1128.6 440.1 1116.5 442.5C1104.4 444.9 1085 448.5 1073.5 450.5C1047.8 454.9 1019.7 460.8 1002.8 465.6C984.7 470.6 983.5 470.7 981.7 467.9C980.3 465.6 977 423.5 977 407.8C977 404.6 976.7 402 976.4 402C976 402 972.9 404.7 969.4 408C952.5 423.8 926.6 435.9 890.5 444.9C875.8 448.5 793.9 461.4 752 466.7C716.4 471.1 671.2 471 653.1 466.4C638.9 462.8 624.2 451.5 618.6 439.8C616.8 436.2 615.1 434 614.1 434C611.4 434 583.6 438.8 564.9 442.5C555.2 444.4 537.7 447.6 525.9 449.5C499.9 453.8 460.2 461.8 442.4 466.4L429.3 469.7L426.8 467.6C424.3 465.6 424.2 465 423.6 450.5C423.3 442.2 421 387.2 418.5 328.1C416 269 413.5 208.2 412.8 193L411.6 165.2L419 155.3C433 136.7 456.7 111 460.1 111C460.6 111 461 112.5 461 114.2C461 116 464.8 176.4 469.5 248.5C474.2 320.6 478 380.1 478 380.8C478 382.9 487.6 382.2 507.6 378.5C518 376.6 541 372.6 558.7 369.6C590.2 364.2 604.9 360.8 614.1 356.8C618.4 355 619 354.4 621 348.7C633.9 312.5 663.7 267.8 712.2 211.9C728.5 193 739 185.4 760.5 177.1C774.7 171.5 785.2 169.6 797 170.4C831 172.6 848.7 190.1 852 224.8C853.1 236.5 852.7 238.1 842 264.5C818 323.6 790.9 353.4 734.6 382.6C718.2 391.1 718.4 391.4 738.5 391.2C757.1 391.1 795.5 386.2 858 376.1C934.2 363.8 955.1 358.1 968.2 346.1L973.3 341.4L972.1 317.9C970.6 287.1 967.6 240 964.4 195.7C962 161.2 962 159.9 963.7 157.7C984.5 131.6 1010.1 105.6 1012.5 108.2C1012.9 108.7 1016.8 144.9 1018 159.5C1019.7 181.7 1020.9 206.9 1022.5 252.5C1024.7 316.7 1027.4 374.6 1028.6 379.9C1029.1 382.2 1029.3 382.3 1037.8 381.7C1046.2 381.2 1076 376.1 1094.5 372C1099.5 370.9 1112.3 368.4 1123 366.4C1176.1 356.5 1246.3 339.5 1314.5 319.9L1335.4 313.8L1337.2 316C1340.5 320.1 1340.4 322.6 1336.6 333.6C1331.1 349.5 1326.6 357.6 1311.3 379C1283.1 418.6 1218.1 505.9 1216.9 506C1216.5 506 1215.9 504.8 1215.6 503.4ZM670.5 338.5C684.3 334 745.6 310.2 752.5 306.8C776.1 294.8 801 277.4 801 272.8C801 261 772.2 244 752.3 244C739.3 244 721.4 251.1 706.5 262.2C696.7 269.5 678.5 287.9 671.1 298C661.1 311.7 653 330.3 653 339.8L653 342.7L658.2 341.8C661.1 341.2 666.6 339.8 670.5 338.5ZM623.6 260.8C622.6 255.7 611.8 59.1 612.4 56.9C613.2 53.7 624.5 40.4 644.8 18.6C661.2 0.9 661.5 0.7 662.2 3.6C662.6 5.2 664.5 26.8 666.5 51.5C677.4 190.6 677.4 194.4 666.3 216.5C659.3 230.5 646.3 245.6 630.8 257.8C624.4 262.7 624 262.9 623.6 260.8Z";

type BottleHandle = {
  click: (clientX: number, clientY: number) => void; // click on the cap: open / close it. Click on the bottle: spray (cap must be open)
  pointer: (clientX: number, clientY: number) => void; // cursor moved: while it is on the bottle, the bottle keeps turning with it
  leave: () => void;
  key: (kind: "activate" | "close" | "left" | "right") => void; // keyboard: Enter/Space opens the cap, then sprays; Escape closes the cap; arrows turn the bottle
  dispose: () => void;
};

/** Reads a CSS colour (hex, rgb, oklch, ...) through a 1px canvas; null if the browser cannot parse it. */
function sampleCss(color: string): { rgb: [number, number, number]; a: number } | null {
  try {
    const c = document.createElement("canvas");
    c.width = c.height = 1;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g || !color) return null;
    g.fillStyle = "#ff00ff";
    const before = g.fillStyle;
    g.fillStyle = color;
    if (g.fillStyle === before && color.trim().toLowerCase() !== "#ff00ff") return null;
    g.clearRect(0, 0, 1, 1);
    g.fillRect(0, 0, 1, 1);
    const d = g.getImageData(0, 0, 1, 1).data;
    return { rgb: [d[0]!, d[1]!, d[2]!], a: d[3]! / 255 };
  } catch {
    return null;
  }
}

/** The page's own background colour and accent, so the glass refracts what is really behind the bottle. */
function pageColors(el: HTMLElement) {
  let bg: [number, number, number] | null = null;
  for (let n: HTMLElement | null = el; n && !bg; n = n.parentElement) {
    const c = sampleCss(getComputedStyle(n).backgroundColor);
    if (c && c.a > 0.5) bg = c.rgb;
  }
  const dark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
  const base: [number, number, number] = bg ?? (dark ? [20, 20, 22] : [250, 248, 244]);
  const acc = sampleCss(getComputedStyle(el).getPropertyValue("--accent").trim())?.rgb ?? base;
  const mix = base.map((v, i) => Math.round(v * 0.75 + acc[i]! * 0.25)) as [number, number, number];
  return { base, center: mix };
}

/**
 * Builds the 3D bottle inside `el` and returns controls for it.
 * Three.js is imported here (in the browser only), so server rendering is unaffected.
 * It throws if WebGL or Three.js is unavailable, so the caller can show the reason.
 */
async function createBottle(el: HTMLElement, onStage: (s: "closed" | "open") => void): Promise<BottleHandle> {
  const THREE: TH = await import("three");
  const { RoundedBoxGeometry } = await import("three/examples/jsm/geometries/RoundedBoxGeometry.js");

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
  el.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // Background = the site's own colours (soft accent glow in the middle), drawn by Three.js so the glass can refract it
  let bgTex: InstanceType<TH["CanvasTexture"]> | null = null;
  const applyBackground = () => {
    const { base, center } = pageColors(el);
    const c = document.createElement("canvas");
    c.width = c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = `rgb(${base.join(",")})`;
    g.fillRect(0, 0, 512, 512);
    const grad = g.createRadialGradient(256, 256, 0, 256, 256, 512 * 0.46);
    grad.addColorStop(0, `rgb(${center.join(",")})`);
    grad.addColorStop(1, `rgb(${base.join(",")})`);
    g.fillStyle = grad;
    g.fillRect(0, 0, 512, 512);
    const next = new THREE.CanvasTexture(c);
    next.colorSpace = THREE.SRGBColorSpace;
    scene.background = next;
    bgTex?.dispose();
    bgTex = next;
  };
  applyBackground();
  const themeWatch = new MutationObserver(applyBackground);
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
  const schemeMq = window.matchMedia?.("(prefers-color-scheme: dark)");
  schemeMq?.addEventListener?.("change", applyBackground);

  // Photo-studio lighting for the reflections: tall soft boxes, a top light and thin rim strips
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = new THREE.Scene();
  studio.add(new THREE.Mesh(new THREE.BoxGeometry(44, 26, 44), new THREE.MeshBasicMaterial({ color: 0x2c2f36, side: THREE.BackSide })));
  const softbox = (w: number, h: number, x: number, y: number, z: number, power: number, color: number) => {
    const m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
    m.color.multiplyScalar(power);
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
    p.position.set(x, y, z);
    p.lookAt(0, 0, 0);
    studio.add(p);
  };
  softbox(4, 18, -9, 2, 6, 9, 0xfff1dc);   // tall warm box, left
  softbox(3, 18, 10, 1, 4, 7, 0xdfeaff);   // tall cool box, right
  softbox(18, 5, 0, 11, 2, 5, 0xffffff);   // top light
  softbox(2.2, 12, 5, 1, 13, 4.5, 0xffffff); // narrow fill strip near the camera, shows as a crisp stripe
  softbox(10, 6, 0, 1, 14, 0.5, 0xffffff);   // very dim general fill
  softbox(1.2, 16, -6, 0, -10, 7, 0xffffff); // rim strips behind the bottle
  softbox(1.2, 16, 7, 0, -9, 6, 0xffe6c0);
  softbox(16, 3, 0, -8, 6, 1.4, 0xfff4e0); // bounce from below
  const envTexture = pmrem.fromScene(studio, 0.02).texture;
  scene.environment = envTexture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(0xfff0c8, 0.8);
  rim.position.set(-4, 2, -3);
  scene.add(key, rim);

  // ---------- Materials ----------
  // Real glass: transmission + index of refraction 1.5, so the liquid and the background bend through it
  const glassOpts = {
    color: 0xffffff, metalness: 0, roughness: 0.02, transmission: 1, ior: 1.5, specularIntensity: 1,
    envMapIntensity: 1.8, attenuationColor: new THREE.Color(0xd5efe6), attenuationDistance: 3.2, side: THREE.DoubleSide,
  };
  const glassMat = new THREE.MeshPhysicalMaterial({ ...glassOpts, thickness: 1.1 });
  const baseMat = new THREE.MeshPhysicalMaterial({ ...glassOpts, thickness: 2.8, attenuationDistance: 2.2 });
  // Perfume: solid in the render (so the glass can refract it), pale yellow with a glossy surface
  const liquidMat = new THREE.MeshPhysicalMaterial({
    color: 0xf3e497, metalness: 0, roughness: 0.08, envMapIntensity: 1.2, clearcoat: 1, clearcoatRoughness: 0.05,
    emissive: 0x3a3312, emissiveIntensity: 0.7,
  });
  const blackMat = new THREE.MeshPhysicalMaterial({
    color: 0x070708, metalness: 0.15, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9,
  });
  const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.4 });
  const tubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, envMapIntensity: 1.2, depthTest: false });

  // Diamond knurling for the cap band (used as a bump map)
  const knurlCanvas = document.createElement("canvas");
  knurlCanvas.width = knurlCanvas.height = 64;
  const kg = knurlCanvas.getContext("2d")!;
  kg.fillStyle = "#000";
  kg.fillRect(0, 0, 64, 64);
  for (const [x, y] of [[16, 16], [48, 16], [0, 48], [32, 48], [64, 48]] as const) {
    const grad = kg.createRadialGradient(x, y, 0, x, y, 15);
    grad.addColorStop(0, "#fff");
    grad.addColorStop(1, "#000");
    kg.fillStyle = grad;
    kg.fillRect(x - 16, y - 16, 32, 32);
  }
  const knurlTex = new THREE.CanvasTexture(knurlCanvas);
  knurlTex.wrapS = knurlTex.wrapT = THREE.RepeatWrapping;
  knurlTex.repeat.set(14, 2);
  const knurlMat = blackMat.clone();
  knurlMat.bumpMap = knurlTex;
  knurlMat.bumpScale = 2;

  // ---------- Bottle ----------
  const bottle = new THREE.Group();
  scene.add(bottle);

  const bodyGeo = new RoundedBoxGeometry(1.7, 1.86, 1.0, 6, 0.07);
  const body = new THREE.Mesh(bodyGeo, glassMat);
  body.position.y = -0.76 + 1.86 / 2;
  const outline = new THREE.LineSegments(
    new THREE.EdgesGeometry(bodyGeo, 15),
    new THREE.LineBasicMaterial({ color: 0x7d8d8d, transparent: true, opacity: 0.3 }),
  );
  outline.position.copy(body.position);
  const thickBase = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.34, 1.0, 6, 0.07), baseMat);
  thickBase.position.y = -1.1 + 0.17;

  // Liquid: a finely divided box whose top surface is animated every frame
  const LW = 1.4, LH = 1.5, LD = 0.7;
  const liquidGeo = new RoundedBoxGeometry(LW, LH, LD, 7, 0.06);
  const liquidPos = liquidGeo.attributes.position as InstanceType<TH["BufferAttribute"]>;
  const liquidRest = Float32Array.from(liquidPos.array as Float32Array);
  const liquid = new THREE.Mesh(liquidGeo, liquidMat);
  liquid.position.y = -1.1 + 0.36 + LH / 2;

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 48), glassMat);
  neck.position.y = 1.1 + 0.09;

  const tube = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.12, 1.08, 0),
        new THREE.Vector3(0.1, 0.3, 0),
        new THREE.Vector3(-0.2, -0.4, 0),
        new THREE.Vector3(-0.55, -0.95, 0),
      ]),
      40, 0.025, 8, false,
    ),
    tubeMat,
  );
  tube.renderOrder = 5; // drawn over the liquid so it stays visible through the glass

  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.32, 48), blackMat);
  collar.position.y = 1.28 + 0.16;

  // Pump head (presses down when spraying) with a white nozzle facing +X
  const pump = new THREE.Group();
  const actuator = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 48), blackMat);
  actuator.position.y = 1.6 + 0.17;
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.05, 16), whiteMat);
  nozzle.rotation.z = Math.PI / 2;
  nozzle.position.set(0.2, 1.84, 0);
  const nozzleTip = new THREE.Object3D();
  nozzleTip.position.set(0.26, 1.84, 0);
  pump.add(actuator, nozzle, nozzleTip);

  // Cap: glossy lower part, knurled band, glossy top disc (origin at the cap's centre)
  const cap = new THREE.Group();
  const capLow = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.4, 64), blackMat);
  capLow.position.y = 0.2 - 0.45;
  const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.42, 64, 1, true), knurlMat);
  capBand.position.y = 0.61 - 0.45;
  const capBandRing = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.45, 64), blackMat);
  capBandRing.rotation.x = Math.PI / 2;
  capBandRing.position.y = 0.4 - 0.45;
  const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 64), blackMat);
  capTop.position.y = 0.86 - 0.45;
  cap.add(capLow, capBand, capBandRing, capTop);
  const capClosedY = 1.1 + 0.45;
  cap.position.y = capClosedY;

  bottle.add(body, outline, thickBase, liquid, neck, tube, collar, pump, cap);
  bottle.position.y = -0.55;

  // ---------- Gold logo on the front of the glass ----------
  // Drawn from the vector curves in LOGO_PATH and filled with a gold gradient (no image is loaded).
  let logoTex: InstanceType<TH["CanvasTexture"]> | null = null;
  let logoMat: InstanceType<TH["MeshPhysicalMaterial"]> | null = null;
  let logoGeo: InstanceType<TH["PlaneGeometry"]> | null = null;
  try {
    const W = 1024, H = Math.round((W * LOGO_H) / LOGO_W);
    const out = document.createElement("canvas");
    out.width = W; out.height = H;
    const ox = out.getContext("2d")!;
    ox.scale(W / LOGO_W, H / LOGO_H);
    const gold = ox.createLinearGradient(0, 0, LOGO_W, LOGO_H);
    gold.addColorStop(0, "#9c6b1f");
    gold.addColorStop(0.3, "#f3d47a");
    gold.addColorStop(0.55, "#c99a3b");
    gold.addColorStop(0.8, "#f6df94");
    gold.addColorStop(1, "#9c6b1f");
    ox.fillStyle = gold;
    ox.fill(new Path2D(LOGO_PATH), "evenodd");
    logoTex = new THREE.CanvasTexture(out);
    logoTex.colorSpace = THREE.SRGBColorSpace;
    logoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    logoMat = new THREE.MeshPhysicalMaterial({
      map: logoTex, transparent: true, metalness: 0.85, roughness: 0.3, envMapIntensity: 1.8,
      emissive: 0xffffff, emissiveMap: logoTex, emissiveIntensity: 0.3, depthWrite: false,
    });
    const logoH = 1.1;
    logoGeo = new THREE.PlaneGeometry((logoH * W) / H, logoH);
    const logo = new THREE.Mesh(logoGeo, logoMat); // front side only: it is not seen from behind the bottle
    logo.position.set(0, 0, 0.504);
    logo.renderOrder = 6;
    bottle.add(logo);
  } catch (err) {
    console.warn("[PerfumeBottle] could not draw the logo:", err);
  }

  // Invisible hit areas: a generous sphere around the cap, and a fixed (non-rotating) box around the whole bottle,
  // so the bottle does not flicker between "on" and "off" while it turns under the cursor.
  const capHit = new THREE.Mesh(new THREE.SphereGeometry(0.66, 12, 8), new THREE.MeshBasicMaterial());
  capHit.visible = false;
  capHit.position.y = 0.25 - 0.45 + 0.2;
  cap.add(capHit);
  const bottleHit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.2, 1.3), new THREE.MeshBasicMaterial());
  bottleHit.visible = false;
  bottleHit.position.y = -0.55 + 0.45;
  scene.add(bottleHit);
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const over = (clientX: number, clientY: number): "cap" | "bottle" | "none" => {
    const r = el.getBoundingClientRect();
    ndc.set(((clientX - r.left) / r.width) * 2 - 1, -(((clientY - r.top) / r.height) * 2 - 1));
    scene.updateMatrixWorld(true);
    raycaster.setFromCamera(ndc, camera);
    if (raycaster.intersectObjects([capHit, capLow, capBand, capTop, capBandRing], false).length) return "cap";
    return raycaster.intersectObject(bottleHit, false).length ? "bottle" : "none";
  };
  const proj = new THREE.Vector3();

  // Soft contact shadow on the surface under the bottle
  const sc = document.createElement("canvas");
  sc.width = sc.height = 128;
  const sg = sc.getContext("2d")!;
  const sgr = sg.createRadialGradient(64, 64, 0, 64, 64, 64);
  sgr.addColorStop(0, "rgba(0,0,0,0.55)");
  sgr.addColorStop(0.5, "rgba(0,0,0,0.22)");
  sgr.addColorStop(1, "rgba(0,0,0,0)");
  sg.fillStyle = sgr;
  sg.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(sc);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.4).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
  );
  shadow.position.y = -1.66;
  shadow.renderOrder = 0;
  scene.add(shadow);

  // ---------- Mist particles (world space) ----------
  const N = 320;
  const pos = new Float32Array(N * 3);
  const vel = new Float32Array(N * 3);
  const life = new Float32Array(N);
  const maxLife = new Float32Array(N).fill(1);
  const baseSize = new Float32Array(N);
  const sizeArr = new Float32Array(N);
  const alphaArr = new Float32Array(N);
  const colorArr = new Float32Array(N * 3); // violet <-> cyan per particle
  const twArr = new Float32Array(N);        // twinkle phase per particle
  const mistGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage);
  const sizeAttr = new THREE.BufferAttribute(sizeArr, 1).setUsage(THREE.DynamicDrawUsage);
  const alphaAttr = new THREE.BufferAttribute(alphaArr, 1).setUsage(THREE.DynamicDrawUsage);
  const colorAttr = new THREE.BufferAttribute(colorArr, 3).setUsage(THREE.DynamicDrawUsage);
  const twAttr = new THREE.BufferAttribute(twArr, 1).setUsage(THREE.DynamicDrawUsage);
  mistGeo.setAttribute("aColor", colorAttr);
  mistGeo.setAttribute("aTw", twAttr);
  mistGeo.setAttribute("position", posAttr);
  mistGeo.setAttribute("aSize", sizeAttr);
  mistGeo.setAttribute("aAlpha", alphaAttr);
  // Glittering violet and cyan mist: soft glow plus twinkling four-point sparkles
  const mistMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { uScale: { value: 600 }, uTime: { value: 0 } },
    vertexShader: `
      attribute float aSize; attribute float aAlpha; attribute vec3 aColor; attribute float aTw;
      varying float vAlpha; varying vec3 vColor; varying float vTw; uniform float uScale;
      void main() {
        vAlpha = aAlpha; vColor = aColor; vTw = aTw;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = aSize * uScale / -mv.z;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying float vAlpha; varying vec3 vColor; varying float vTw; uniform float uTime;
      void main() {
        vec2 p = gl_PointCoord - 0.5;
        float d = length(p);
        float glow = smoothstep(0.5, 0.0, d);
        glow *= glow;
        float star = max(0.0, 1.0 - abs(p.x) * 12.0) * max(0.0, 1.0 - abs(p.y) * 2.0)
                   + max(0.0, 1.0 - abs(p.y) * 12.0) * max(0.0, 1.0 - abs(p.x) * 2.0);
        float tw = pow(0.5 + 0.5 * sin(uTime * 16.0 + vTw * 40.0), 3.0);
        vec3 col = mix(vColor, vec3(1.0), clamp(star * tw * 0.9 + glow * 0.22, 0.0, 1.0));
        float a = (glow * 0.7 + star * tw) * vAlpha;
        gl_FragColor = vec4(col, a);
      }`,
  });
  const mist = new THREE.Points(mistGeo, mistMat);
  mist.frustumCulled = false;
  mist.renderOrder = 10;
  scene.add(mist);

  const origin = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  let cursor = 0;
  const emit = () => {
    const i = cursor;
    cursor = (cursor + 1) % N;
    const speed = 2.4 + Math.random() * 2.4;
    tmp.set(
      dir.x + (Math.random() - 0.5) * 0.55,
      dir.y + (Math.random() - 0.5) * 0.55 + 0.05,
      dir.z + (Math.random() - 0.5) * 0.55,
    ).normalize().multiplyScalar(speed);
    pos[i * 3] = origin.x; pos[i * 3 + 1] = origin.y; pos[i * 3 + 2] = origin.z;
    vel[i * 3] = tmp.x; vel[i * 3 + 1] = tmp.y; vel[i * 3 + 2] = tmp.z;
    maxLife[i] = life[i] = 0.7 + Math.random() * 0.7;
    baseSize[i] = (0.6 + Math.random() * 0.8) * (Math.random() < 0.3 ? 1.7 : 1); // some bigger glitter flecks
    const m = Math.random(); // 0 = violet, 1 = cyan
    colorArr[i * 3] = 0.56 + (0.08 - 0.56) * m;
    colorArr[i * 3 + 1] = 0.26 + (0.86 - 0.26) * m;
    colorArr[i * 3 + 2] = 1;
    twArr[i] = Math.random();
  };

  // ---------- Liquid physics ----------
  // The surface stays level in the world while the bottle turns (spring-lagged tilt), lags behind
  // the bottle's spin (corner-to-corner saddle shape), and rings like a real slosh after any kick.
  const lq = {
    tx: 0, tz: 0, vtx: 0, vtz: 0,        // lagged surface tilt
    th: 0, vth: 0,                        // lagged spin of the liquid
    q1: 0, v1: 0, q2: 0, v2: 0,           // two standing slosh waves (along X and along Z)
    prevYaw: 0, prevPitch: 0, prevOmega: 0, prevPitchRate: 0,
  };
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const gUp = new THREE.Vector3();
  const invQ = new THREE.Quaternion();
  const kick = (amount: number) => {
    lq.v1 += (Math.random() - 0.5) * 2 * amount;
    lq.v2 += (Math.random() - 0.5) * 2 * amount;
  };
  const updateLiquid = (dt: number, t: number) => {
    const yaw = bottle.rotation.y, pitch = bottle.rotation.x;
    const omega = (yaw - lq.prevYaw) / dt, pitchRate = (pitch - lq.prevPitch) / dt;
    // sudden changes of motion push the liquid (inertia)
    lq.v1 += clamp(omega - lq.prevOmega, -3, 3) * 0.7;
    lq.v2 += clamp(pitchRate - lq.prevPitchRate, -3, 3) * 0.9;
    lq.prevYaw = yaw; lq.prevPitch = pitch; lq.prevOmega = omega; lq.prevPitchRate = pitchRate;

    // level-in-the-world surface, lagging behind
    invQ.copy(bottle.quaternion).invert();
    gUp.set(0, 1, 0).applyQuaternion(invQ);
    const ttx = -gUp.x / gUp.y, ttz = -gUp.z / gUp.y;
    lq.vtx += (45 * (ttx - lq.tx) - 6.5 * lq.vtx) * dt; lq.tx += lq.vtx * dt;
    lq.vtz += (45 * (ttz - lq.tz) - 6.5 * lq.vtz) * dt; lq.tz += lq.vtz * dt;
    // liquid lags behind the bottle's spin (angles are wrapped so many full turns never break it)
    const dyaw = Math.atan2(Math.sin(yaw - lq.th), Math.cos(yaw - lq.th));
    lq.vth += (55 * dyaw - 5.5 * lq.vth) * dt; lq.th += lq.vth * dt;
    const lag = clamp(-dyaw, -1, 1);
    // standing waves
    lq.v1 += (-81 * lq.q1 - 2.2 * lq.v1) * dt; lq.q1 = clamp(lq.q1 + lq.v1 * dt, -0.17, 0.17);
    lq.v2 += (-121 * lq.q2 - 2.6 * lq.v2) * dt; lq.q2 = clamp(lq.q2 + lq.v2 * dt, -0.13, 0.13);

    const a = lq.q1, b = lq.q2, sad = 0.42 * lag, tx = lq.tx, tz = lq.tz;
    const arr = liquidPos.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const x = liquidRest[i]!, y0 = liquidRest[i + 1]!, z = liquidRest[i + 2]!;
      const w = smooth(-0.15 * LH, 0.5 * LH, y0);
      let h = tx * x + tz * z
        + a * Math.sin((Math.PI * x) / LW) + b * Math.sin((Math.PI * z) / LD)
        + sad * ((x * z) / ((LW / 2) * (LD / 2)))
        + 0.007 * Math.sin(6 * x + 2.3 * t) * Math.cos(4 * z - 1.7 * t) + 0.004 * Math.sin(9 * z + 3.1 * t);
      h = clamp(h, -0.22, 0.22);
      arr[i + 1] = y0 + h * w;
    }
    liquidPos.needsUpdate = true;
    liquidGeo.computeVertexNormals();
  };

  // ---------- State & interaction ----------
  // Rotation is "dragged" by the cursor: while the cursor moves over the bottle the bottle keeps turning
  // (as many times round as you like). When the cursor leaves, the bottle stays exactly where it is.
  let capT = 0, capGoal = 0, pumpPhase = 1, sprayLeft = 0, acc = 0;
  let yawTarget = 0, pitchTarget = 0, lastX: number | null = null;
  let time = 0, raf = 0, stopped = false;
  const setCursor = (kind: "cap" | "bottle" | "none") => {
    el.style.cursor = kind === "cap" || (kind === "bottle" && capGoal === 1 && capT > 0.85) ? "pointer" : "default";
  };
  function smooth(a: number, b: number, t: number) {
    const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  }

  const resize = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
    const dist = Math.max(8, 6.6 / (2 * Math.tan(halfFov) * camera.aspect));
    camera.position.set(0, 0.85, dist);
    camera.lookAt(0, 0.1, 0);
    camera.updateProjectionMatrix();
    mistMat.uniforms["uScale"]!.value = (h * renderer.getPixelRatio()) / (2 * Math.tan(halfFov));
  };
  const ro = new ResizeObserver(resize);
  ro.observe(el);
  resize();

  const clock = new THREE.Clock();
  const tick = () => {
    if (stopped) return;
    raf = requestAnimationFrame(tick);
    const dt = Math.min(clock.getDelta(), 0.05) || 0.016;
    time += dt;

    // Smoothly follow the rotation the cursor has built up; no automatic return to the start position
    const k = 1 - Math.exp(-dt * 6);
    bottle.rotation.y += (yawTarget - bottle.rotation.y) * k;
    bottle.rotation.x += (pitchTarget - bottle.rotation.x) * k;
    bottle.position.y = -0.55 + Math.sin(time * 1.2) * 0.03;
    shadow.rotation.y = bottle.rotation.y;
    (shadow.material as InstanceType<TH["MeshBasicMaterial"]>).opacity = 0.85 - (bottle.position.y + 0.55) * 4;

    // Cap: lift off, then slide to the left and hover
    capT += Math.sign(capGoal - capT) * Math.min(Math.abs(capGoal - capT), dt * 1.4);
    const lift = smooth(0, 0.45, capT), slide = smooth(0.35, 1, capT);
    cap.position.set(-slide * 1.95, capClosedY + lift * 0.7 - slide * 0.55 + (capT > 0.99 ? Math.sin(time * 1.5) * 0.04 : 0), 0);
    cap.rotation.z = slide * 0.5;

    // Pump press
    if (pumpPhase < 1) pumpPhase = Math.min(1, pumpPhase + dt * 4.5);
    pump.position.y = -Math.sin(pumpPhase * Math.PI) * 0.1;

    updateLiquid(dt, time);

    // Emit mist
    if (sprayLeft > 0) {
      sprayLeft -= dt;
      acc += dt * 360;
      bottle.updateMatrixWorld(true);
      nozzleTip.getWorldPosition(origin);
      dir.set(1, 0, 0).transformDirection(bottle.matrixWorld);
      while (acc >= 1) { acc -= 1; emit(); }
    } else acc = 0;

    // Move mist
    const drag = Math.exp(-2.4 * dt);
    for (let i = 0; i < N; i++) {
      if (life[i]! <= 0) { alphaArr[i] = 0; continue; }
      life[i]! -= dt;
      const p = 1 - Math.max(life[i]!, 0) / maxLife[i]!;
      vel[i * 3]! *= drag; vel[i * 3 + 1] = vel[i * 3 + 1]! * drag + 0.12 * dt; vel[i * 3 + 2]! *= drag;
      pos[i * 3]! += vel[i * 3]! * dt; pos[i * 3 + 1]! += vel[i * 3 + 1]! * dt; pos[i * 3 + 2]! += vel[i * 3 + 2]! * dt;
      sizeArr[i] = baseSize[i]! * (0.12 + p * 0.55);
      alphaArr[i] = (1 - p) * (1 - p) * Math.min(1, 0.3 + p * 8) * 0.95;
    }
    posAttr.needsUpdate = sizeAttr.needsUpdate = alphaAttr.needsUpdate = colorAttr.needsUpdate = twAttr.needsUpdate = true;
    mistMat.uniforms["uTime"]!.value = time;

    renderer.render(scene, camera);
  };
  tick();

  const toggleCap = () => {
    capGoal = capGoal === 0 ? 1 : 0;
    kick(capGoal === 1 ? 0.5 : 0.4);
    onStage(capGoal === 1 ? "open" : "closed");
  };
  const spray = () => {
    if (capGoal !== 1 || capT < 0.85) return; // only after the cap is off
    sprayLeft = 0.45;
    pumpPhase = 0;
    kick(1.1);
  };

  return {
    click: (clientX, clientY) => {
      const where = over(clientX, clientY);
      if (where === "cap") toggleCap();
      else if (where === "bottle") spray();
    },
    pointer: (clientX, clientY) => {
      const where = over(clientX, clientY);
      setCursor(where);
      // the bottle only turns while the cursor is on it (a floating open cap does not count)
      const on = where === "bottle" || (where === "cap" && capGoal === 0);
      if (!on) { lastX = null; pitchTarget = 0; return; }
      // moving the cursor sideways over the bottle turns it by the same amount, again and again
      if (lastX !== null) yawTarget += (clientX - lastX) * 0.014;
      lastX = clientX;
      // moving up / down tips it slightly
      const r = el.getBoundingClientRect();
      const py = -(((clientY - r.top) / r.height) * 2 - 1);
      const cy = proj.set(0, -0.55, 0).project(camera).y;
      const halfH = Math.abs(proj.set(0, 0.55, 0).project(camera).y - cy) || 0.4;
      pitchTarget = clamp(-(py - cy) / halfH, -1, 1) * 0.25;
    },
    leave: () => { lastX = null; pitchTarget = 0; el.style.cursor = "default"; }, // the turn stays where it is
    key: kind => {
      if (kind === "left") { yawTarget -= 0.6; return; }
      if (kind === "right") { yawTarget += 0.6; return; }
      if (kind === "close") { if (capGoal === 1) toggleCap(); return; }
      if (capGoal === 0) toggleCap(); else spray();
    },
    dispose: () => {
      stopped = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse(o => {
        const m = o as InstanceType<TH["Mesh"]>;
        m.geometry?.dispose();
        const mat = m.material as unknown;
        (Array.isArray(mat) ? mat : [mat]).forEach(x => (x as { dispose?: () => void } | undefined)?.dispose?.());
      });
      logoGeo?.dispose();
      logoMat?.dispose();
      logoTex?.dispose();
      knurlTex.dispose();
      shadowTex.dispose();
      bgTex?.dispose();
      themeWatch.disconnect();
      schemeMq?.removeEventListener?.("change", applyBackground);
      envTexture.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}

/**
 * Interactive 3D bottle: flat rectangular glass with a thick base, light yellow liquid that sloshes,
 * a gold logo on the front, a black spray collar and a knurled black cap.
 * - Move the cursor over the bottle to turn it; it stays where you leave it.
 * - Click the cap to take it off; click the cap again to put it back.
 * - With the cap off, click the bottle to spray.
 * If the 3D view cannot start, the reason is shown in place of the bottle (and in the browser console).
 */
function PerfumeBottle() {
  const mount = useRef<HTMLDivElement>(null);
  const api = useRef<BottleHandle | null>(null);
  const [stage, setStage] = useState<"closed" | "open">("closed");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const el = mount.current;
    if (!el) return;
    let disposed = false;
    let handle: BottleHandle | null = null;
    createBottle(el, setStage)
      .then(h => {
        if (disposed) { h.dispose(); return; }
        handle = h;
        api.current = h;
      })
      .catch((err: unknown) => {
        console.error("[PerfumeBottle] could not start the 3D view:", err);
        if (!disposed) setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      disposed = true;
      api.current = null;
      handle?.dispose();
    };
  }, []);

  return (
    <section aria-label="3D perfume bottle" className="relative mx-auto w-full max-w-6xl px-4 pt-10 md:px-6">
      <div className="relative">
        <div
          role="button"
          tabIndex={0}
          aria-label={stage === "closed" ? "3D perfume bottle. Press Enter to open the cap, arrow keys to turn it." : "3D perfume bottle. Press Enter to spray, Escape to close the cap, arrow keys to turn it."}
          className="relative h-[460px] w-full touch-pan-y select-none overflow-hidden rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-ring md:h-[560px]"
          onClick={e => api.current?.click(e.clientX, e.clientY)}
          onKeyDown={e => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); api.current?.key("activate"); }
            else if (e.key === "Escape") api.current?.key("close");
            else if (e.key === "ArrowLeft") { e.preventDefault(); api.current?.key("left"); }
            else if (e.key === "ArrowRight") { e.preventDefault(); api.current?.key("right"); }
          }}
          onPointerMove={e => api.current?.pointer(e.clientX, e.clientY)}
          onPointerLeave={() => api.current?.leave()}
        >
          <div ref={mount} className="absolute inset-0" />
          {error && (
            <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-muted-foreground">
              3D preview could not start: {error}
            </p>
          )}
          <span role="status" className="sr-only">
            {stage === "closed" ? "Cap is on. Click the cap to open it." : "Cap is off. Click the bottle to spray, or click the cap to close it."}
          </span>
        </div>
      </div>
    </section>
  );
}

function Storefront() {
  const tagline = useStore((s) => s.site.tagline);
  const bottleDesign = useStore((s) => s.site.bottleDesign);
  const search = Route.useSearch();
  const navigate = useNavigate();

  return (
    <div className="relative min-h-screen">
      <UserHeader />
      <main>
        {/* The photo always spans the full screen width uncropped; the name sits in the centre of its left half. */}
        <section className="relative">
          <img src={homeBackground} alt="" fetchPriority="high" width={1672} height={941} className="block h-auto w-full" />
          {/* Keeps the name readable over the photo in both designs. */}
          <div aria-hidden="true" className="absolute inset-0 bg-background/25 dark:bg-background/70" />
          <div className="absolute inset-y-0 left-0 grid w-1/2 place-items-center px-2 text-center sm:px-6">
            <div className="relative -top-8 left-8 min-w-0 max-w-full md:-top-16 md:left-16">
              <h1 className="break-words font-brand text-[clamp(1.25rem,5.2vw,5rem)] leading-tight text-brand md:text-[clamp(1.56rem,6.5vw,6.25rem)]"><BrandName /></h1>
              {tagline && <p className="mx-auto mt-[1vw] max-w-xl text-[clamp(0.7rem,1.6vw,1.125rem)] text-muted-foreground md:text-[clamp(0.875rem,2vw,1.41rem)]">{tagline}</p>}
            </div>
          </div>
        </section>

        {selectedBottle(bottleDesign, search.bottle) === 'republic'
          ? <RepublicBottle key={search.sender ?? ''} initialName={search.sender ?? ''} />
          : <PerfumeBottle />}

        <div className="pt-8">
          <HeroCarousel />
        </div>

        <div className="mx-auto max-w-6xl px-4 py-10 text-center md:px-6">
          <Button
            onClick={() => navigate({ to: "/products", search: { q: "" } })}
            className="h-auto rounded-md px-8 py-3 text-sm font-medium"
          >
            Browse all perfumes
          </Button>
        </div>
      </main>

      <UserFooter />
      <Link to="/calendar" className="fixed bottom-5 right-5 z-50 max-w-[calc(100vw-2.5rem)] rounded-lg border border-primary/30 bg-card px-4 py-3 text-sm font-medium text-primary shadow-lg transition-colors hover:bg-accent">
        One page calendar 2027
      </Link>
    </div>
  );
}
