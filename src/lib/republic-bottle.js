// Adapted from the owner-supplied Republic Day bottle; imported only in the browser.

    import * as THREE from "three";
    import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

    const LOGO_W = 1341;
    const LOGO_H = 1705;
    const LOGO_PATH =
      "M544.5 1701.1C541.8 1700.1 534.8 1697.1 529 1694.5C510.3 1686 494.5 1681.9 486.4 1683.5C476.3 1685.3 490.7 1677.2 502.5 1674.3L509.5 1672.6L505.7 1671.1L501.9 1669.7L502.2 1624.6C502.5 1580.5 502.5 1579.4 504.7 1575.4C507.6 1570 513.6 1564.7 519.4 1562.5C525.1 1560.3 525.5 1560.6 523.3 1565.6C521.7 1569.2 521.5 1573.9 521.5 1619.5C521.5 1676.9 520.9 1673.4 530.4 1676.3C533.5 1677.3 540 1679.9 544.8 1682.2C557.5 1688.1 563.6 1690 569.9 1690L575.5 1690.1L570.6 1694.6C561.3 1703.1 554.7 1704.7 544.5 1701.1ZM931.5 1696.1C925.4 1693 920.4 1687.3 906.9 1668C886.2 1638.4 884.3 1636 879.7 1633.9C872.1 1630.5 872.3 1630.2 871.8 1646.8C871.4 1663.4 870.3 1666.8 864.2 1670.3C860.9 1672.2 844 1674.1 844 1672.6C844 1672.2 845.3 1670.8 846.9 1669.4C852.3 1664.9 852.5 1663.3 852.5 1617C852.5 1570.6 852.3 1568.8 846.9 1564.8C842.2 1561.3 843.3 1560.7 852.5 1561.2C862.2 1561.9 866.4 1563.8 869.5 1569C871.3 1572.2 871.5 1574.5 871.8 1598.8C872.1 1618.8 872.5 1625 873.4 1625C874.1 1625 876.8 1623.6 879.4 1621.9C886.8 1617 894.8 1605.1 898 1594.3C899.2 1590.3 899.7 1589.9 911.1 1584C924.7 1577 924.2 1576.8 921.5 1589.2C917.4 1608.8 908 1619 888.6 1625.2L878.5 1628.5L887.2 1629.2C903.1 1630.4 905.2 1632.1 923.3 1657.7C930.2 1667.5 937.7 1677.7 940.1 1680.4C944.9 1685.8 952.3 1691 955.3 1691C958.2 1691 956.8 1693.3 952.4 1695.5C946.6 1698.4 936.6 1698.7 931.5 1696.1ZM386.2 1687.8C392.1 1682.2 392.9 1679.6 399 1644.5C406.2 1602.9 406.8 1601 414 1591.4C419.5 1584.1 434 1574.8 429.8 1581.2C427.2 1585.2 425 1593.4 422.5 1608.1C419.6 1624.7 419.4 1628 421.2 1626.2C422 1625.4 425.9 1625 432.2 1625C443.2 1625 443.9 1625.6 439.4 1630.9C436.9 1633.9 436.6 1634 428 1634C423.1 1634 418.9 1634.4 418.5 1634.9C418.2 1635.5 416.4 1644.4 414.6 1654.7C410.8 1676.2 408.4 1682.2 401.9 1686.9C397.9 1689.9 390.6 1692 384.8 1692L381.7 1692L386.2 1687.8ZM691 1691.1C681.8 1688.3 675.1 1682.3 671.8 1674.1C669.6 1668.6 669.5 1667.4 669.2 1624.5L668.8 1580.5L659.6 1610.5C652.9 1632.1 649.9 1640.6 648.7 1640.8C645.9 1641.4 639.4 1639.1 635.2 1636C629.7 1632 627.3 1627 620.5 1605C617.3 1594.8 614.4 1586.1 613.9 1585.5C612.8 1584.4 612.8 1653.6 613.9 1660.3C614.4 1663.1 615.5 1665.6 616.6 1666.5C618.4 1667.8 618.2 1668 613.7 1670C606.4 1673.2 602.9 1673.5 600 1671.2L597.5 1669.2L597 1620.8C596.5 1568.1 596.6 1568.9 590.5 1564.2C589.1 1563.1 588 1561.9 588 1561.6C588 1560.3 612.1 1561 615.3 1562.4C622.6 1565.5 626.4 1572.8 632.5 1595.6C637.2 1612.9 640.5 1621.4 643.9 1624.4C645.8 1626.1 645.9 1626.1 646.9 1622.3C647.5 1620.2 652 1605.7 656.9 1590L665.7 1561.5L671.6 1561.6C674.9 1561.6 678.9 1562.4 680.6 1563.3C686.7 1566.5 686.8 1566.8 687.3 1618.5C687.9 1673.9 688.9 1682 695.8 1689.2L698.4 1692L695.9 1691.9C694.6 1691.9 692.4 1691.5 691 1691.1ZM776.2 1673.5C768.2 1672.1 759.7 1667.8 756.6 1663.7C754.4 1660.8 754 1651.2 756 1650C756.7 1649.6 759.4 1651.5 762.4 1654.5C771.6 1663.7 785.8 1669.2 794.3 1666.9C799.3 1665.6 804.5 1660.4 805.4 1655.9C807.1 1647.3 802.3 1641.1 781.2 1624.7C759.4 1607.8 755 1601.9 755 1589.9C755.1 1568.7 778.4 1556.7 808.6 1562.5C817.4 1564.2 823.6 1566.9 827.1 1570.6L829.5 1573.1L825 1581.6C820.2 1590.5 819.5 1591.2 818.5 1588C817.2 1584 810.2 1576.4 805.4 1573.8C793.1 1567.1 782.1 1570.4 779.1 1581.6C776.4 1591.9 782.4 1599.9 805.1 1615.6C826.1 1630.1 830.5 1636 829.8 1648.5C829.5 1654.7 829.1 1656.2 825.9 1660.5C817.9 1671.8 797 1677.3 776.2 1673.5ZM463.3 1671.4C456.9 1668.2 454.3 1661 448 1629.8C438.7 1584.4 433.8 1571.1 424.7 1566.3C421.6 1564.8 411.2 1564.9 403.8 1566.6C401.7 1567.1 401 1566.9 401 1565.7C401 1563.8 414.9 1560.4 426.5 1559.4C449.1 1557.6 454.5 1566.2 466.5 1623.4C473.1 1654.7 475.9 1661.3 483.8 1664.6C485.5 1665.4 487 1666.3 487 1666.6C487 1666.9 484.4 1668.2 481.3 1669.6C473.8 1672.9 467.5 1673.6 463.3 1671.4ZM724 1671.3C721.9 1670.2 719.7 1667.9 718.5 1665.5C716.6 1661.7 716.5 1659.2 716.2 1611.1L715.9 1560.7L720.5 1561.3C726.7 1562.2 730.6 1564.4 732.7 1568.3C734.3 1571.2 734.6 1576 735.1 1617C735.4 1642 735.7 1662.7 735.8 1662.8C735.9 1663 737.3 1664.5 739 1666L742 1668.8L738.2 1670.3C731.5 1673 727.8 1673.2 724 1671.3ZM647.5 1499.3C636.6 1497.6 615.4 1489.8 591.2 1478.6C541.1 1455.4 512 1447.5 482.4 1449.3C467 1450.3 467.1 1448.4 482.8 1440.2C500.6 1430.9 519.3 1424.7 534.3 1423.2L541.5 1422.5L531.2 1418.6L521 1414.8L521 1303.6C521 1180.4 520.8 1184.9 527.6 1171.1C534 1158.1 547.8 1146.6 565.2 1139.6C579 1134.1 579.9 1134.6 575.5 1145.6C569.4 1160.8 569.7 1154.6 569.3 1283.6C568.9 1412.2 568.8 1409.9 574.5 1421.5L576.9 1426.6L587.9 1429.7C601.6 1433.7 614 1438.7 634.8 1448.4C666.9 1463.5 676 1466.3 693.7 1466.4C700.4 1466.5 706.1 1466.8 706.4 1467.1C708.3 1469 681.6 1490.1 670.5 1495.5C663.4 1499 654.6 1500.5 647.5 1499.3ZM828 1469.4C828 1468.2 829.6 1466.7 832.6 1465.1C838.1 1462.1 846.2 1453.4 849.5 1446.9C854.7 1436.7 858.4 1420.3 867 1369.5C878 1304.7 886.2 1260.1 888.5 1252.5C894.8 1231.7 908.9 1209.8 924 1197.5C931.4 1191.5 946.5 1182 948.7 1182C951.3 1182 951.1 1184.8 948.1 1189.5C944.3 1195.5 939.4 1209 936.9 1220.3C934.8 1230 923 1301.7 923 1304.7C923.1 1306.3 923.2 1306.3 924.3 1304.9C927.7 1300.5 930.7 1300 956.6 1300L981.2 1300L980.5 1302.8C979.5 1307.1 975.1 1314.2 971 1318.1C965.7 1323.2 961.3 1324 938.8 1324L919.4 1324L912.6 1363.2C908.9 1384.8 904.7 1407.5 903.4 1413.5C895.7 1449.2 873.7 1468.4 837.8 1470.7C828.6 1471.3 828 1471.2 828 1469.4ZM76.5 1423.4C55.2 1420.5 46.5 1418.5 35.6 1414.1C19.6 1407.7 7.7 1397.7 4.4 1387.8C3.2 1383.9 2.9 1380.7 3.3 1374.6C4 1364.7 5.3 1360.6 8.5 1359.2C10.7 1358.2 11.2 1358.5 14.4 1362.9C22.6 1374.1 41.2 1389.5 54.8 1396.4C70.2 1404.2 90.1 1407.8 102.1 1405C123.7 1400 137.9 1379.1 132.5 1360.4C127.2 1341.9 117.2 1331.6 70.5 1296C32.5 1267 21.9 1257.2 13.1 1242.6C-0.1 1220.6 -0.3 1194.9 12.8 1174.9C30.7 1147.6 64.9 1134 115.5 1134C148.6 1134 173.9 1141.3 189.3 1155.2L195.1 1160.5L184.2 1181C178.2 1192.3 172.6 1202.8 171.8 1204.4L170.3 1207.3L167.7 1201.6C160.2 1185.2 144.5 1168.7 129.6 1161.5C102.7 1148.5 78.8 1153.5 69 1174.2C61.2 1190.6 63.6 1206.3 76.5 1224.5C84.5 1235.7 96.3 1245.7 129 1268.7C165.7 1294.6 172 1299.7 180.6 1310.4C192.5 1325.2 197 1336.9 197 1353C197 1388.7 170.4 1412.3 119.8 1421.6C111.8 1423.1 82.7 1424.3 76.5 1423.4ZM301.2 1422.5C277.6 1417.3 261.5 1399.5 255.3 1371.5C253.9 1365.6 253.6 1349.8 253 1268.5C252.3 1164.2 252.4 1166.6 246.6 1155.2C244 1150.1 236.7 1142.7 233.1 1141.5C231.7 1141.1 231 1140 231 1138.4L231 1136L243.2 1136C272.6 1136.1 285.9 1140.6 294.1 1153.2C301.5 1164.8 301.4 1162.5 302 1262.5C302.6 1349.5 302.6 1351.7 304.7 1359.2C308.9 1374.2 315.9 1384 325.2 1388C333.4 1391.5 344.4 1390.6 354.7 1385.5C368.8 1378.5 382.5 1362.5 389.7 1344.5L392.5 1337.5L392.8 1236.8C393 1142.1 393.2 1136 394.8 1136C395.7 1136 400.6 1136.6 405.7 1137.4C420.9 1139.7 430 1145.1 435.4 1155C441.7 1166.5 441.3 1160.3 442 1279.5C442.5 1364.6 442.9 1389.4 443.9 1392.5C446.4 1400.2 449.9 1405.1 454.6 1407.1C460.4 1409.7 460.2 1411.5 453.7 1414.4C430.7 1424.5 414.2 1424 404.3 1412.6C398.8 1406.4 395 1392.4 393.4 1372.6L392.8 1364.7L390.7 1368.1C380.5 1384.8 366.9 1400.4 355.4 1408.6C337.9 1421.1 318.1 1426.1 301.2 1422.5ZM1327.5 1423C1299.2 1419.3 1276.1 1403.3 1259.6 1376.1C1257.1 1371.9 1237.6 1332.5 1216.4 1288.5C1195.2 1244.5 1177.4 1208.1 1176.9 1207.6C1175.7 1206.3 1175.8 1381.3 1177 1390.9C1178.2 1399.9 1180.5 1404.1 1184.8 1405.4C1190.9 1407.1 1189 1409.4 1177 1414.5C1152.1 1425 1136.7 1424.2 1130.8 1412.2L1128.5 1407.5L1127.9 1291C1127.4 1188.5 1127.2 1173.7 1125.7 1167.8C1122.6 1154.8 1117.8 1147.3 1109.4 1142.4C1106.6 1140.8 1105 1139.1 1105 1137.9C1105 1136.1 1106.1 1136 1128.3 1136C1154.2 1136 1159.3 1136.8 1168.9 1142.2C1176.6 1146.6 1187.6 1157.8 1194.4 1168.3C1197.6 1173.1 1220.6 1218.1 1245.6 1268.3L1291 1359.5L1291 1247.8C1291 1142 1291.1 1136 1292.8 1136C1293.7 1136 1298.6 1136.6 1303.7 1137.4C1319.4 1139.8 1328.1 1145.1 1333.9 1156C1340 1167.4 1339.9 1165.2 1340 1300.8L1340 1424L1336.8 1423.9C1335 1423.8 1330.8 1423.4 1327.5 1423ZM1041.3 1421.1C1032.1 1418.7 1022.6 1409.8 1017.4 1398.6C1011.7 1386.2 1003.6 1354.6 995.9 1315.3C974.6 1205.5 960.8 1165.9 939.2 1152.2C927.3 1144.6 907.3 1144 882.6 1150.5C875.8 1152.3 876.3 1152.4 875.8 1148.5C875.5 1145.6 875.7 1145.4 883.9 1142.7C908.9 1134.3 946.7 1129.3 965.2 1132C985.6 1134.9 996.2 1144.5 1009.5 1172.2C1020.2 1194.7 1025.8 1214.6 1039.5 1279C1052.2 1339.2 1053.9 1346.3 1058.2 1360C1065.7 1383.6 1071.9 1393.3 1083.2 1398.9C1086.6 1400.6 1090.1 1402 1091 1402C1092.9 1402 1095 1403.9 1095 1405.6C1095 1407.4 1082.4 1413.6 1070.7 1417.5C1059.6 1421.2 1047.5 1422.7 1041.3 1421.1ZM688 1419.1C688 1417.9 688.5 1417 689.1 1417C691.5 1417 699 1410.8 701.9 1406.3C709.9 1394.2 710.9 1381.9 711 1295.5C711 1232.2 711.2 1229.5 716.8 1217.6C722.7 1205.2 732.7 1195.8 748.5 1187.7L756.5 1183.6L742 1181.4C691.1 1173.6 658.9 1174.3 630.1 1184C614.8 1189.2 616.1 1183.8 634 1168.5C672.5 1135.5 707.7 1128.1 774.1 1139.1C807.1 1144.6 830.7 1144.2 844.8 1138C853.5 1134.1 852.2 1138.1 837.9 1159.5C822.5 1182.6 814.9 1186.4 784.3 1185.8C774.7 1185.7 767.7 1186 767.1 1186.5C765.8 1188 763.1 1195.7 761.3 1203.5C759.9 1209.6 759.6 1221.8 759.1 1299.5C758.5 1386.1 758.4 1388.7 756.4 1394.6C752.2 1406.8 745.3 1413.8 732.9 1418.1C727.4 1420.1 723.9 1420.4 707.2 1420.8C688.2 1421.2 688 1421.2 688 1419.1ZM808.5 760.9C801 757 791.5 749.5 785.2 742.5L780.5 737.1L769 739.6C750.8 743.5 723.3 748 715.8 748.3C708 748.5 706.7 747.6 707.6 742.4C707.9 740.6 707.8 739 707.3 738.7C706.9 738.4 700.4 740 693 742.2C685.6 744.3 676.2 746.4 672.2 746.7L664.8 747.3L665.2 742.9C665.4 739.5 665.2 738.5 664 738.6C663.2 738.7 654.3 740.4 644.3 742.3C622.1 746.7 609.3 748.6 608.4 747.7C608 747.3 608.2 744.9 608.7 742.3C609.3 739.6 609.7 737.3 609.5 737.1C609.3 736.9 606 737.5 602.3 738.4C591.9 741 549 748.7 549 748.1C548.9 744.9 546 721.6 545.6 721.3C545.4 721.1 541.1 723.9 536.2 727.7C522.5 738.1 514.2 742.4 494 749.4C468.7 758.2 458.8 760.2 442.5 760.2C397.7 760.2 376.2 740 384.9 706.2C396.2 662.2 424.8 634.1 473 619.7C490.3 614.5 492.5 614.3 494.6 617.5C497.5 621.9 502.1 639 502.2 645.6C502.3 655.2 495.8 669.4 484.6 684.3C480.5 689.8 478.4 691.7 473.5 694C459.4 700.6 427 707.4 427 703.7C427 700.8 432 686.6 434.8 681.5C437.3 676.8 437.9 676.4 443 675.2C458.1 671.8 469 668.6 474 666.2L479.5 663.5L479.4 658C479.1 649.1 477.9 647 472.8 647C464.8 647 442.3 654.8 420.2 665.2C412.6 668.8 403.5 677.3 400.6 683.4C397.9 689.2 397.3 699 399.4 704.4C401.5 709.8 408.9 717 415.4 719.9C428.5 725.7 452 726.4 480.5 722C513.2 716.9 532.3 709.9 542 699.4L546.3 694.8L545.6 684.6C544.4 667 543.1 642.7 543 636.4C543 630.4 543.1 630.2 550.4 620.4C555.7 613.2 558.2 608.9 559.5 604.5C560.4 601.2 563 594.3 565.2 589.2C569.3 579.9 569.3 579.8 578.9 572.6C597.3 558.7 616 547.4 626.8 543.6L631 542.1L631 544.9C631 548.4 628.3 557.6 626.2 560.9C622.5 567.1 615.4 572.8 598.5 583.5C576.2 597.6 564 607.1 564 610.3C564.1 620.1 571.1 712.5 571.9 713.3C574 715.4 623 705.6 637.2 700.2C642.8 698 647.8 696.6 648.2 696.9C648.6 697.3 647.6 700.8 645.9 704.8C644.3 708.8 643.2 712.5 643.5 713C644.7 715 654.2 714 663.3 711C671.3 708.3 678.9 704.5 691.2 697.1C696.2 694.1 696.7 695.6 693.4 704.6C691.9 708.7 691 712.3 691.3 712.7C693.5 714.8 715.2 706.1 725.6 698.9C728 697.3 730.1 696.4 730.4 696.8C730.7 697.3 730 700.5 729 703.9C727.9 707.4 727 711.5 727 713.1C727 715.8 727.3 716 730.6 716C735.3 716 756.1 712.5 767 709.8C778.6 707 787.6 703.3 789.4 700.6C790.2 699.3 792.2 697.7 793.8 697.1C796.7 695.9 797.3 696.1 804.5 701C815 708.1 825.6 712.9 833.4 714.3C843.5 716 878.1 710.5 883.9 706.2C888.5 702.8 888.5 703.1 886.6 664L884.8 627L887.5 623.4C889 621.4 893.4 616.6 897.3 612.7L904.3 605.5L905.1 610.5C905.5 613.2 906.3 626.3 907 639.5C907.6 652.7 908.7 670.4 909.5 678.8C911.1 696.2 911.2 695.5 903.1 712.3C897.8 723.3 892.7 730.6 888.2 733.9C883.8 737 869.7 740.7 851.2 743.6C842 745 833.5 746.4 832.3 746.6C830.8 1469.9 828.4 749.5 825.4 754C821 760.7 817.7 764 815.5 764C815 764 811.8 762.6 808.5 760.9ZM936.6 726.2C935.8 702.3 934.5 678.4 932.4 650.7L930.9 629.9L940.6 619.4C945.9 613.6 950.5 609.2 950.9 609.5C952 610.7 958 718.4 957 721.2C954.8 727.9 941 746 938.1 746C937.7 746 937 737.1 936.6 726.2ZM80.5 614.3C25.8 609.7 5.4 588.3 0.8 530.7C-0.6 513 0.5 500.6 5 481.9C24.4 402.2 68.1 320.8 128.3 252.2C138.2 240.9 138.3 240.8 141.9 241.5C154.6 243.8 185.7 265.3 194.4 277.8L197.2 281.9L193.9 287.7C184.2 304.8 163.2 332.7 148.2 348.2L137.7 359L132.1 355.9C129 354.2 120.6 349 113.4 344.4C106.2 339.8 99.6 335.8 98.8 335.5C96.5 334.6 68.8 367.5 64.2 376.5C57.1 390.5 44.8 444.6 44.7 462.5C44.5 494 63.8 512.8 102.1 518C121.9 520.7 156.6 518.8 182.2 513.5C224.3 504.9 273.9 482.6 283.7 468.1C286.5 463.9 286.8 455.7 284.4 441.2C280.6 417.2 270.8 397.5 252.5 377.3L246 370.1L249.7 360.8C257.8 340.5 279.8 299.8 287 291.7L289.7 288.7L293.3 290.8C305.6 298.5 327.3 336.5 335.6 364.9C340.6 382.1 337.5 415.8 328.5 443.5C308.1 505.9 251.5 567.6 188.2 596.3C155.6 611.1 117.7 617.5 80.5 614.3ZM1215.6 503.4C1214.3 498.5 1222.9 476.1 1236.5 449.1C1245.4 431.1 1252.1 416 1251.5 415.1C1249.1 411.1 1227.7 415 1186.7 426.9C1175.3 430.2 1159.8 434.1 1152.2 435.5C1144.7 436.9 1128.6 440.1 1116.5 442.5C1104.4 444.9 1085 448.5 1073.5 450.5C1047.8 454.9 1019.7 460.8 1002.8 465.6C984.7 470.6 983.5 470.7 981.7 467.9C980.3 465.6 977 423.5 977 407.8C977 404.6 976.7 402 976.4 402C976 402 972.9 404.7 969.4 408C952.5 423.8 926.6 435.9 890.5 444.9C875.8 448.5 793.9 461.4 752 466.7C716.4 471.1 671.2 471 653.1 466.4C638.9 462.8 624.2 451.5 618.6 439.8C616.8 436.2 615.1 434 614.1 434C611.4 434 583.6 438.8 564.9 442.5C555.2 444.4 537.7 447.6 525.9 449.5C499.9 453.8 460.2 461.8 442.4 466.4L429.3 469.7L426.8 467.6C424.3 465.6 424.2 465 423.6 450.5C423.3 442.2 421 387.2 418.5 328.1C416 269 413.5 208.2 412.8 193L411.6 165.2L419 155.3C433 136.7 456.7 111 460.1 111C460.6 111 461 112.5 461 114.2C461 116 464.8 176.4 469.5 248.5C474.2 320.6 478 380.1 478 380.8C478 382.9 487.6 382.2 507.6 378.5C518 376.6 541 372.6 558.7 369.6C590.2 364.2 604.9 360.8 614.1 356.8C618.4 355 619 354.4 621 348.7C633.9 312.5 663.7 267.8 712.2 211.9C728.5 193 739 185.4 760.5 177.1C774.7 171.5 785.2 169.6 797 170.4C831 172.6 848.7 190.1 852 224.8C853.1 236.5 852.7 238.1 842 264.5C818 323.6 790.9 353.4 734.6 382.6C718.2 391.1 718.4 391.4 738.5 391.2C757.1 391.1 795.5 386.2 858 376.1C934.2 363.8 955.1 358.1 968.2 346.1L973.3 341.4L972.1 317.9C970.6 287.1 967.6 240 964.4 195.7C962 161.2 962 159.9 963.7 157.7C984.5 131.6 1010.1 105.6 1012.5 108.2C1012.9 108.7 1016.8 144.9 1018 159.5C1019.7 181.7 1020.9 206.9 1022.5 252.5C1024.7 316.7 1027.4 374.6 1028.6 379.9C1029.1 382.2 1029.3 382.3 1037.8 381.7C1046.2 381.2 1076 376.1 1094.5 372C1099.5 370.9 1112.3 368.4 1123 366.4C1176.1 356.5 1246.3 339.5 1314.5 319.9L1335.4 313.8L1337.2 316C1340.5 320.1 1340.4 322.6 1336.6 333.6C1331.1 349.5 1326.6 357.6 1311.3 379C1283.1 418.6 1218.1 505.9 1216.9 506C1216.5 506 1215.9 504.8 1215.6 503.4ZM670.5 338.5C684.3 334 745.6 310.2 752.5 306.8C776.1 294.8 801 277.4 801 272.8C801 261 772.2 244 752.3 244C739.3 244 721.4 251.1 706.5 262.2C696.7 269.5 678.5 287.9 671.1 298C661.1 311.7 653 330.3 653 339.8L653 342.7L658.2 341.8C661.1 341.2 666.6 339.8 670.5 338.5ZM623.6 260.8C622.6 255.7 611.8 59.1 612.4 56.9C613.2 53.7 624.5 40.4 644.8 18.6C661.2 0.9 661.5 0.7 662.2 3.6C662.6 5.2 664.5 26.8 666.5 51.5C677.4 190.6 677.4 194.4 666.3 216.5C659.3 230.5 646.3 245.6 630.8 257.8C624.4 262.7 624 262.9 623.6 260.8Z";

    function sampleCss(color) {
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
        return { rgb: [d[0], d[1], d[2]], a: d[3] / 255 };
      } catch {
        return null;
      }
    }

    function pageColors(el) {
      let bg = null;
      for (let n = el; n && !bg; n = n.parentElement) {
        const c = sampleCss(getComputedStyle(n).backgroundColor);
        if (c && c.a > 0.5) bg = c.rgb;
      }
      const dark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
      const base = bg ?? (dark ? [20, 20, 22] : [250, 248, 244]);
      const acc = sampleCss(getComputedStyle(el).getPropertyValue("--accent").trim())?.rgb ?? base;
      const mix = base.map((v, i) => Math.round(v * 0.75 + acc[i] * 0.25));
      return { base, center: mix };
    }

    export function createRepublicBottle(el, statusEl, nameInput) {
      const events = new AbortController();
      const listen = (type, handler, options = {}) => el.addEventListener(type, handler, { ...options, signal: events.signal });
      const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: false });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;
      renderer.domElement.style.cssText = "display:block;width:100%;height:100%";
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();

      let bgTex = null;
      const applyBackground = () => {
        const { base, center } = pageColors(el);
        const c = document.createElement("canvas");
        c.width = c.height = 512;
        const g = c.getContext("2d");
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
      themeWatch.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class", "style", "data-theme"],
      });
      const schemeMq = window.matchMedia?.("(prefers-color-scheme: dark)");
      schemeMq?.addEventListener?.("change", applyBackground);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const studio = new THREE.Scene();
      studio.add(new THREE.Mesh(new THREE.BoxGeometry(44, 26, 44), new THREE.MeshBasicMaterial({ color: 0x2c2f36, side: THREE.BackSide })));
      const softbox = (w, h, x, y, z, power, color) => {
        const m = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
        m.color.multiplyScalar(power);
        const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m);
        p.position.set(x, y, z);
        p.lookAt(0, 0, 0);
        studio.add(p);
      };
      softbox(4, 18, -9, 2, 6, 9, 0xfff1dc);
      softbox(3, 18, 10, 1, 4, 7, 0xdfeaff);
      softbox(18, 5, 0, 11, 2, 5, 0xffffff);
      softbox(2.2, 12, 5, 1, 13, 4.5, 0xffffff);
      softbox(10, 6, 0, 1, 14, 0.5, 0xffffff);
      softbox(1.2, 16, -6, 0, -10, 7, 0xffffff);
      softbox(1.2, 16, 7, 0, -9, 6, 0xffe6c0);
      softbox(16, 3, 0, -8, 6, 1.4, 0xfff4e0);
      const envTexture = pmrem.fromScene(studio, 0.02).texture;
      scene.environment = envTexture;

      const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 80);
      const key = new THREE.DirectionalLight(0xffffff, 1.4);
      key.position.set(3, 4, 5);
      const rim = new THREE.DirectionalLight(0xfff0c8, 0.8);
      rim.position.set(-4, 2, -3);
      scene.add(key, rim);

      const glassOpts = {
        color: 0xffffff, metalness: 0, roughness: 0.02, transmission: 1, ior: 1.5, specularIntensity: 1,
        envMapIntensity: 1.8, attenuationColor: new THREE.Color(0xd5efe6), attenuationDistance: 3.2, side: THREE.DoubleSide,
      };
      const glassMat = new THREE.MeshPhysicalMaterial({ ...glassOpts, thickness: 1.1 });
      const baseMat = new THREE.MeshPhysicalMaterial({ ...glassOpts, thickness: 2.8, attenuationDistance: 2.2 });
      const liquidMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff, vertexColors: true, metalness: 0, roughness: 0.08, envMapIntensity: 1.2, clearcoat: 1, clearcoatRoughness: 0.05,
        emissive: 0x3a3312, emissiveIntensity: 0.7,
      });
      const blackMat = new THREE.MeshPhysicalMaterial({
        color: 0x070708, metalness: 0.15, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.9,
      });
      const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf4f4f4, roughness: 0.4 });
      const tubeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, envMapIntensity: 1.2, depthTest: false });

      const knurlCanvas = document.createElement("canvas");
      knurlCanvas.width = knurlCanvas.height = 64;
      const kg = knurlCanvas.getContext("2d");
      kg.fillStyle = "#000";
      kg.fillRect(0, 0, 64, 64);
      for (const [x, y] of [[16, 16], [48, 16], [0, 48], [32, 48], [64, 48]]) {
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

      // polished gold trim
      const goldMat = new THREE.MeshPhysicalMaterial({
        color: 0xd9ae52, metalness: 1, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.1, envMapIntensity: 1.7,
      });
      const ring = (r, h, y) => {
        const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 96), goldMat);
        m.position.y = y;
        return m;
      };
      const bottle = new THREE.Group();
      const rig = new THREE.Group();
      scene.add(rig);
      rig.add(bottle);

      const bodyGeo = new RoundedBoxGeometry(1.7, 1.86, 1.0, 10, 0.07);
      const body = new THREE.Mesh(bodyGeo, glassMat);
      body.position.y = -0.76 + 1.86 / 2;
      const outline = new THREE.LineSegments(
        new THREE.EdgesGeometry(bodyGeo, 15),
        new THREE.LineBasicMaterial({ color: 0xcfe0dc, transparent: true, opacity: 0.5 }),
      );
      outline.position.copy(body.position);
      const thickBase = new THREE.Mesh(new RoundedBoxGeometry(1.7, 0.34, 1.0, 10, 0.07), baseMat);
      thickBase.position.y = -1.1 + 0.17;

      const LW = 1.4, LH = 1.5, LD = 0.7;
      const liquidGeo = new RoundedBoxGeometry(LW, LH, LD, 7, 0.06);
      const liquidPos = liquidGeo.attributes.position;
      const liquidRest = Float32Array.from(liquidPos.array);
      {
        const cArr = new Float32Array(liquidPos.count * 3);
        const lo = new THREE.Color(0xd7a93a), hi = new THREE.Color(0xfaf0b8), tmp = new THREE.Color();
        for (let i = 0; i < liquidPos.count; i++) {
          tmp.copy(lo).lerp(hi, Math.pow(Math.min(1, Math.max(0, (liquidRest[i * 3 + 1] / LH + 0.5))), 0.8));
          cArr.set([tmp.r, tmp.g, tmp.b], i * 3);
        }
        liquidGeo.setAttribute("color", new THREE.BufferAttribute(cArr, 3));
      }
      const liquid = new THREE.Mesh(liquidGeo, liquidMat);
      liquid.position.y = -1.1 + 0.36 + LH / 2;

      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.18, 96), glassMat);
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
      tube.renderOrder = 5;

      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.32, 96), blackMat);
      collar.position.y = 1.28 + 0.16;

      const pump = new THREE.Group();
      const actuator = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.34, 96), blackMat);
      actuator.position.y = 1.6 + 0.17;
      const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.06, 24), goldMat);
      nozzle.rotation.z = Math.PI / 2;
      nozzle.position.set(0.2, 1.84, 0);
      const nozzleTip = new THREE.Object3D();
      nozzleTip.position.set(0.26, 1.84, 0);
      pump.add(actuator, nozzle, nozzleTip, ring(0.208, 0.035, 1.6 + 0.03), ring(0.208, 0.02, 1.6 + 0.32));

      const cap = new THREE.Group();
      const capLow = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.4, 96), blackMat);
      capLow.position.y = 0.2 - 0.45;
      const capBand = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.42, 96, 1, true), knurlMat);
      capBand.position.y = 0.61 - 0.45;
      const ringMat = blackMat.clone();
      ringMat.polygonOffset = true;
      ringMat.polygonOffsetFactor = -1;
      ringMat.polygonOffsetUnits = -1;
      const capBandRing = new THREE.Mesh(new THREE.RingGeometry(0.36, 0.45, 96), ringMat);
      capBandRing.rotation.x = Math.PI / 2;
      capBandRing.position.y = 0.4 - 0.45;
      const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.08, 96), blackMat);
      capTop.position.y = 0.86 - 0.45;
      cap.add(capLow, capBand, capBandRing, capTop, ring(0.368, 0.05, -0.43), ring(0.31, 0.014, 0.86 - 0.45 + 0.045));
      const capClosedY = 1.1 + 0.45;
      cap.position.y = capClosedY;

      bottle.add(body, outline, thickBase, liquid, neck, tube, collar, pump, cap, ring(0.312, 0.05, 1.28 + 0.025), ring(0.308, 0.03, 1.6 - 0.015));
      bottle.position.set(0, -0.55, 0);

      // Gold vector logo
      const W = 2048, H = Math.round((W * LOGO_H) / LOGO_W);
      const out = document.createElement("canvas");
      out.width = W; out.height = H;
      const ox = out.getContext("2d");
      ox.scale(W / LOGO_W, H / LOGO_H);
      const gold = ox.createLinearGradient(0, 0, LOGO_W, LOGO_H);
      gold.addColorStop(0, "#9c6b1f");
      gold.addColorStop(0.3, "#f3d47a");
      gold.addColorStop(0.55, "#c99a3b");
      gold.addColorStop(0.8, "#f6df94");
      gold.addColorStop(1, "#9c6b1f");
      ox.fillStyle = gold;
      ox.fill(new Path2D(LOGO_PATH), "evenodd");
      const logoTex = new THREE.CanvasTexture(out);
      logoTex.colorSpace = THREE.SRGBColorSpace;
      logoTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const logoMesh = new THREE.Mesh(
        new THREE.PlaneGeometry((1.1 * W) / H, 1.1),
        new THREE.MeshPhysicalMaterial({
          map: logoTex, transparent: true, metalness: 0.85, roughness: 0.3,
          emissive: 0xffffff, emissiveMap: logoTex, emissiveIntensity: 0.3, depthWrite: false,
        }),
      );
      logoMesh.position.set(0, 0, 0.504);
      logoMesh.renderOrder = 6;
      bottle.add(logoMesh);

      const ptc = document.createElement("canvas");
      ptc.width = 2048; ptc.height = 160;
      const pg = ptc.getContext("2d");
      const pgold = pg.createLinearGradient(0, 0, 2048, 0);
      pgold.addColorStop(0, "#9c6b1f"); pgold.addColorStop(0.5, "#f3d47a"); pgold.addColorStop(1, "#9c6b1f");
      pg.fillStyle = pgold;
      pg.textAlign = "center"; pg.textBaseline = "middle";
      pg.font = "600 74px system-ui, Arial, sans-serif";
      if ("letterSpacing" in pg) pg.letterSpacing = "14px";
      pg.fillText("EAU DE PARFUM  \u2022  100 ML", 1024, 82);
      const printTex = new THREE.CanvasTexture(ptc);
      printTex.colorSpace = THREE.SRGBColorSpace;
      printTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const print = new THREE.Mesh(
        new THREE.PlaneGeometry(1.15, 1.15 * 160 / 2048),
        new THREE.MeshPhysicalMaterial({ map: printTex, transparent: true, metalness: 0.85, roughness: 0.3, emissive: 0xffffff, emissiveMap: printTex, emissiveIntensity: 0.28, depthWrite: false }),
      );
      print.position.set(0, -0.64, 0.504);
      print.renderOrder = 6;
      bottle.add(print);

      const capHit = new THREE.Mesh(new THREE.SphereGeometry(0.66, 12, 8), new THREE.MeshBasicMaterial());
      capHit.visible = false;
      capHit.position.y = 0.25 - 0.45 + 0.2;
      cap.add(capHit);
      const bottleHit = new THREE.Mesh(new THREE.BoxGeometry(1.9, 3.2, 1.3), new THREE.MeshBasicMaterial());
      bottleHit.visible = false;
      bottleHit.position.y = -0.55 + 0.45;
      rig.add(bottleHit);

      const raycaster = new THREE.Raycaster();
      const ndc = new THREE.Vector2();
      const over = (clientX, clientY) => {
        const r = el.getBoundingClientRect();
        ndc.set(((clientX - r.left) / r.width) * 2 - 1, -(((clientY - r.top) / r.height) * 2 - 1));
        scene.updateMatrixWorld(true);
        raycaster.setFromCamera(ndc, camera);
        if (raycaster.intersectObjects([capHit, capLow, capBand, capTop, capBandRing], false).length) return "cap";
        return raycaster.intersectObject(bottleHit, false).length ? "bottle" : "none";
      };

      const sc = document.createElement("canvas");
      sc.width = sc.height = 256;
      const sg = sc.getContext("2d");
      const sgr = sg.createRadialGradient(128, 128, 0, 128, 128, 128);
      sgr.addColorStop(0, "rgba(0,0,0,0.55)");
      sgr.addColorStop(0.5, "rgba(0,0,0,0.22)");
      sgr.addColorStop(1, "rgba(0,0,0,0)");
      sg.fillStyle = sgr;
      sg.fillRect(0, 0, 256, 256);
      const shadowTex = new THREE.CanvasTexture(sc);
      const shadow = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 2.4).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }),
      );
      shadow.position.set(0, -1.66, 0);
      shadow.renderOrder = 0;
      rig.add(shadow);

      // warm glow on the floor under the bottle
      const gc = document.createElement("canvas");
      gc.width = gc.height = 128;
      const gg = gc.getContext("2d");
      const ggr = gg.createRadialGradient(64, 64, 0, 64, 64, 64);
      ggr.addColorStop(0, "rgba(255,210,120,0.55)");
      ggr.addColorStop(0.5, "rgba(255,190,90,0.16)");
      ggr.addColorStop(1, "rgba(255,190,90,0)");
      gg.fillStyle = ggr;
      gg.fillRect(0, 0, 128, 128);
      const glowTex = new THREE.CanvasTexture(gc);
      glowTex.colorSpace = THREE.SRGBColorSpace;
      const floorGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(5.2, 3.4).rotateX(-Math.PI / 2),
        new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.55 }),
      );
      floorGlow.position.set(0, -1.655, 0);
      floorGlow.renderOrder = 0;
      rig.add(floorGlow);

      // slow gold dust floating around the bottle
      const DUST = 70;
      const dustPos = new Float32Array(DUST * 3), dustSeed = new Float32Array(DUST);
      for (let i = 0; i < DUST; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 3.6;
        dustPos[i * 3 + 1] = -1.5 + Math.random() * 4.2;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
        dustSeed[i] = Math.random() * 6.28;
      }
      const dustGeo = new THREE.BufferGeometry();
      const dustAttr = new THREE.BufferAttribute(dustPos, 3).setUsage(THREE.DynamicDrawUsage);
      dustGeo.setAttribute("position", dustAttr);
      const dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({
        map: glowTex, color: 0xffd98a, size: 0.13, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending,
      }));
      dust.frustumCulled = false;
      dust.renderOrder = 1;
      rig.add(dust);
      function updateAmbient(dt) {
        for (let i = 0; i < DUST; i++) {
          dustPos[i * 3] += Math.sin(time * 0.6 + dustSeed[i]) * 0.08 * dt;
          dustPos[i * 3 + 1] += (0.12 + 0.05 * Math.sin(dustSeed[i])) * dt;
          if (dustPos[i * 3 + 1] > 2.7) dustPos[i * 3 + 1] = -1.5;
        }
        dustAttr.needsUpdate = true;
        floorGlow.material.opacity = 0.5 + Math.sin(time * 1.1) * 0.07;
      }

      // ---- Spray + morph particle system ------------------------------------
      // Soft round glow sprites (no square pixels), a real mist stream with drag and
      // turbulence, big faint fog puffs that fade away, and a staggered, curved morph
      // into the greeting text.
      const COUNT = 22000;
      const isFog = (i) => i % 7 === 0;
      const pos = new Float32Array(COUNT * 3);       // simulated position
      const vel = new Float32Array(COUNT * 3);
      const outPos = new Float32Array(COUNT * 3);    // what is drawn
      const outCol = new Float32Array(COUNT * 3);
      const sprayCol = new Float32Array(COUNT * 3);
      const targetCol = new Float32Array(COUNT * 3);
      const targetPos = new Float32Array(COUNT * 3);
      const sizeArr = new Float32Array(COUNT);
      const alphaArr = new Float32Array(COUNT);
      const phase = new Float32Array(COUNT);
      const spawnT = new Float32Array(COUNT);
      const delay = new Float32Array(COUNT);
      const arc = new Float32Array(COUNT * 2);
      const spawned = new Uint8Array(COUNT);

      const SAFFRON = new THREE.Color(0xff9933);
      const WHITE = new THREE.Color(0xffffff);
      const GREEN = new THREE.Color(0x138808);
      const CHAKRA = new THREE.Color(0x1b4dff);

      const geo = new THREE.BufferGeometry();
      const posAttr = new THREE.BufferAttribute(outPos, 3).setUsage(THREE.DynamicDrawUsage);
      const colAttr = new THREE.BufferAttribute(outCol, 3).setUsage(THREE.DynamicDrawUsage);
      const sizeAttr = new THREE.BufferAttribute(sizeArr, 1).setUsage(THREE.DynamicDrawUsage);
      const alphaAttr = new THREE.BufferAttribute(alphaArr, 1).setUsage(THREE.DynamicDrawUsage);
      geo.setAttribute("position", posAttr);
      geo.setAttribute("aColor", colAttr);
      geo.setAttribute("aSize", sizeAttr);
      geo.setAttribute("aAlpha", alphaAttr);
      geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));

      const mistMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: { uScale: { value: 600 }, uTime: { value: 0 }, uFade: { value: 1 } },
        vertexShader: `
          attribute vec3 aColor; attribute float aSize; attribute float aAlpha; attribute float aPhase;
          uniform float uScale; uniform float uTime; uniform float uFade;
          varying vec3 vColor; varying float vAlpha;
          void main() {
            vColor = aColor;
            float tw = 0.88 + 0.12 * sin(uTime * 3.0 + aPhase * 6.2831);
            vAlpha = aAlpha * tw * uFade;
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = max(1.0, aSize * uScale / -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: `
          varying vec3 vColor; varying float vAlpha;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = 1.0 - smoothstep(0.0, 0.5, d);
            a *= a;
            vec3 c = vColor + vec3(0.30) * a * a;
            gl_FragColor = vec4(c, a * vAlpha);
            #include <colorspace_fragment>
          }`,
      });
      const mist = new THREE.Points(geo, mistMat);
      mist.frustumCulled = false;
      mist.renderOrder = 10;
      scene.add(mist);

      function buildTargets(sender) {
        const name = (sender || "Friend").trim().toUpperCase();
        const lines = ["HAPPY", "REPUBLIC", "DAY", `FROM ${name}`];
        const cw = 1600, ch = 1200;
        const tc = document.createElement("canvas");
        tc.width = cw; tc.height = ch;
        const ctx = tc.getContext("2d", { willReadFrequently: true });
        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, cw, ch);
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        const face = (w, px) => `${w} ${px}px system-ui, Arial, sans-serif`;
        let F = 190;
        ctx.font = face(900, F);
        while (ctx.measureText(lines[1]).width > cw * 0.94 && F > 60) { F -= 4; ctx.font = face(900, F); }
        let F2 = Math.round(F * 0.78);
        ctx.font = face(800, F2);
        while (ctx.measureText(lines[3]).width > cw * 0.94 && F2 > 36) { F2 -= 4; ctx.font = face(800, F2); }
        const lh = F * 1.32;
        const cy = [ch / 2 - 1.5 * lh, ch / 2 - 0.5 * lh, ch / 2 + 0.5 * lh, ch / 2 + 1.5 * lh + F * 0.12];
        const fs = [F, F, F, F2];
        lines.forEach((ln, i) => { ctx.font = face(i < 3 ? 900 : 800, fs[i]); ctx.fillText(ln, cw / 2, cy[i]); });

        const px = ctx.getImageData(0, 0, cw, ch).data;
        const samples = [];
        for (let y = 0; y < ch; y += 2) {
          for (let x = 0; x < cw; x += 2) {
            if (px[(y * cw + x) * 4] > 90) samples.push(x, y);
          }
        }
        const n = samples.length / 2;
        const ws = 6.1 / cw; // world units per canvas pixel

        // Spread the particles evenly over the whole text.
        const M = Math.ceil(COUNT * (1 - 1 / 7));
        let k = 0;
        for (let i = 0; i < COUNT; i++) {
          const i3 = i * 3;
          if (isFog(i)) {
            targetPos[i3] = 1.35; targetPos[i3 + 1] = 0; targetPos[i3 + 2] = 0;
            targetCol[i3] = 1; targetCol[i3 + 1] = 1; targetCol[i3 + 2] = 1;
            continue;
          }
          const s = n ? Math.min(n - 1, Math.floor(((k++ + Math.random()) * n) / M)) : 0;
          const sx = samples[s * 2] ?? cw / 2, sy = samples[s * 2 + 1] ?? ch / 2;
          let li = 0;
          for (let j = 1; j < 4; j++) if (Math.abs(sy - cy[j]) < Math.abs(sy - cy[li])) li = j;
          const rel = (sy - cy[li]) / (fs[li] * 0.74) + 0.5; // 0 top .. 1 bottom of the letters
          let c = WHITE;
          if (rel < 0.36) c = SAFFRON;
          else if (rel > 0.64) c = GREEN;
          else if (Math.random() < 0.05) c = CHAKRA;
          targetPos[i3] = (sx + (Math.random() - 0.5) * 2 - cw / 2) * ws + 1.35;
          targetPos[i3 + 1] = -(sy + (Math.random() - 0.5) * 2 - ch / 2) * ws + 0.25;
          targetPos[i3 + 2] = (Math.random() - 0.5) * 0.05;
          targetCol[i3] = c.r; targetCol[i3 + 1] = c.g; targetCol[i3 + 2] = c.b;
        }
      }

      const lq = { tx: 0, tz: 0, vtx: 0, vtz: 0, th: 0, vth: 0, q1: 0, v1: 0, q2: 0, v2: 0, prevYaw: 0, prevPitch: 0, prevOmega: 0, prevPitchRate: 0 };
      const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
      const gUp = new THREE.Vector3(), invQ = new THREE.Quaternion();
      const smooth = (a, b, t) => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };
      const kick = (amount) => { lq.v1 += (Math.random() - 0.5) * 2 * amount; lq.v2 += (Math.random() - 0.5) * 2 * amount; };

      const tip = new THREE.Vector3(), dir = new THREE.Vector3();
      const su = new THREE.Vector3(), sv = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
      let capT = 0, capGoal = 0, pumpPhase = 1;
      let state = "idle"; // idle | spraying | clearing
      let stage = 0;      // 0 spraying, 1 forming text, 2 holding
      let stateTime = 0, clearT = 0, pending = false;
      let yawTarget = 0, pitchTarget = 0, lastX = null, time = 0;
      let rigScale = 1.55, leftness = 0;
      rig.scale.setScalar(rigScale);

      const SPRAY_DUR = 0.9;   // seconds the nozzle keeps emitting
      const MORPH_START = 1.0; // first particle starts heading for the text
      const MORPH_DUR = 1.9;   // each particle's travel time
      const HOLD_AT = MORPH_START + 0.85 + MORPH_DUR;
      const DISSOLVE_AT = HOLD_AT + 3.0;       // text stays readable ~3 s, then drifts away
      const DISSOLVE_DUR = 1.5, DISSOLVE_SPREAD = 0.8;
      const END_AT = DISSOLVE_AT + DISSOLVE_SPREAD + DISSOLVE_DUR + 0.1;

      function beginSpray() {
        buildTargets(nameInput.value);
        for (let i = 0; i < COUNT; i++) {
          const i3 = i * 3;
          spawned[i] = 0;
          alphaArr[i] = 0;
          spawnT[i] = Math.random() * SPRAY_DUR;
          // the greeting forms as a soft wave sweeping left to right
          const sweep = Math.min(1, Math.max(0, (targetPos[i3] + 1.7) / 6.1));
          delay[i] = sweep * 0.55 + Math.random() * 0.3;
          arc[i * 2] = (Math.random() - 0.5) * 1.5;
          arc[i * 2 + 1] = (Math.random() - 0.5) * 1.0;
          phase[i] = Math.random();
          const fog = isFog(i);
          const c = i % 3 === 0 ? SAFFRON : i % 3 === 1 ? WHITE : GREEN;
          sprayCol[i3] = fog ? 0.95 : c.r * 0.85 + 0.15;
          sprayCol[i3 + 1] = fog ? 0.9 : c.g * 0.85 + 0.15;
          sprayCol[i3 + 2] = fog ? 0.78 : c.b * 0.85 + 0.15;
          if (fog) { targetCol[i3] = sprayCol[i3]; targetCol[i3 + 1] = sprayCol[i3 + 1]; targetCol[i3 + 2] = sprayCol[i3 + 2]; }
          sizeArr[i] = fog ? 0.12 : 0.045;
        }
        alphaAttr.needsUpdate = sizeAttr.needsUpdate = true;
        phaseDirty();
        mistMat.uniforms["uFade"].value = 1;
        pumpPhase = 0;
        kick(1.1);
        state = "spraying";
        stage = 0;
        stateTime = 0;
        statusEl.textContent = "Spraying…";
      }
      function phaseDirty() { geo.attributes["aPhase"].needsUpdate = true; }

      // Click / button: open the cap if needed, then spray as soon as it is open.
      function requestSpray() {
        capGoal = 1; pending = true;
        yawTarget = Math.round(yawTarget / (Math.PI * 2)) * Math.PI * 2; // face front so the nozzle points at the text
        pitchTarget = 0;
      }


      const ease5 = (c) => c * c * c * (c * (c * 6 - 15) + 10);

      function updateParticles(dt) {
        mistMat.uniforms["uTime"].value = time;

        if (pending && capT >= 0.85) {
          pending = false;
          if (state === "idle") beginSpray();
          else { state = "clearing"; clearT = 0; }
        }
        if (state === "idle") return;
        if (state === "clearing") {
          clearT += dt;
          mistMat.uniforms["uFade"].value = Math.max(0, 1 - clearT / 0.45);
          if (clearT >= 0.45) beginSpray();
          return;
        }

        stateTime += dt;
        const t = stateTime;
        if (stage === 0 && t >= MORPH_START) { stage = 1; statusEl.textContent = `Forming "FROM ${(nameInput.value || "Friend").trim().toUpperCase()}"…`; }
        if (stage === 1 && t >= HOLD_AT) { stage = 2; statusEl.textContent = `Happy Republic Day, ${(nameInput.value || "Friend").trim()}!`; }

        // nozzle follows the bobbing / turning bottle
        rig.updateMatrixWorld(true);
        nozzleTip.getWorldPosition(tip);
        dir.set(1, 0, 0).applyQuaternion(bottle.quaternion).normalize();
        su.crossVectors(dir, UP).normalize();
        sv.crossVectors(dir, su);

        const dragA = Math.exp(-2.4 * dt), dragF = Math.exp(-3.2 * dt);
        for (let i = 0; i < COUNT; i++) {
          const i3 = i * 3;
          const fog = isFog(i);

          if (!spawned[i]) {
            if (t < spawnT[i]) continue;
            spawned[i] = 1;
            const speed = fog ? 3.6 + Math.random() * 3 : 4.5 + Math.random() * 7;
            const a = Math.random() * 6.2832;
            const r = Math.pow(Math.random(), 0.6) * speed * (fog ? 0.3 : 0.2);
            const ca = Math.cos(a) * r, sa = Math.sin(a) * r;
            pos[i3] = tip.x; pos[i3 + 1] = tip.y; pos[i3 + 2] = tip.z;
            vel[i3] = dir.x * speed + su.x * ca + sv.x * sa;
            vel[i3 + 1] = dir.y * speed + su.y * ca + sv.y * sa;
            vel[i3 + 2] = dir.z * speed + su.z * ca + sv.z * sa;
          }

          // motion: drag + gentle turbulence + a little lift, like a real mist
          const dg = fog ? dragF : dragA;
          const w = time * 4 + phase[i] * 40;
          vel[i3] = vel[i3] * dg + Math.sin(w + pos[i3 + 1] * 3) * 0.9 * dt;
          vel[i3 + 1] = vel[i3 + 1] * dg + (Math.cos(w * 1.3 + pos[i3] * 2) * 0.9 + 0.25) * dt;
          vel[i3 + 2] = vel[i3 + 2] * dg + Math.sin(w * 0.8 + pos[i3 + 1] * 2) * 0.9 * dt;
          pos[i3] += vel[i3] * dt;
          pos[i3 + 1] += vel[i3 + 1] * dt;
          pos[i3 + 2] += vel[i3 + 2] * dt;

          const age = t - spawnT[i];
          let e = 0;
          if (!fog) {
            const m = (t - MORPH_START - delay[i]) / MORPH_DUR;
            if (m > 0) e = m >= 1 ? 1 : ease5(m);
          }
          const s = Math.sin(Math.PI * e);               // 0 at both ends: a curved flight path
          const sh = e >= 1 ? 0.0035 : 0;                // tiny shimmer once settled
          outPos[i3] = pos[i3] * (1 - e) + (targetPos[i3] + arc[i * 2] * s) * e + sh * Math.sin(time * 2.2 + phase[i] * 60);
          outPos[i3 + 1] = pos[i3 + 1] * (1 - e) + (targetPos[i3 + 1] + arc[i * 2 + 1] * s) * e + sh * Math.cos(time * 1.9 + phase[i] * 55);
          outPos[i3 + 2] = pos[i3 + 2] * (1 - e) + (targetPos[i3 + 2] + arc[i * 2] * s * 0.4) * e;
          outCol[i3] = sprayCol[i3] * (1 - e) + targetCol[i3] * e;
          outCol[i3 + 1] = sprayCol[i3 + 1] * (1 - e) + targetCol[i3 + 1] * e;
          outCol[i3 + 2] = sprayCol[i3 + 2] * (1 - e) + targetCol[i3 + 2] * e;

          // dissolve: the text lifts off as dust, left to right, and fades out
          let dis = 0;
          if (!fog) {
            const q = (t - DISSOLVE_AT - delay[i] * DISSOLVE_SPREAD) / DISSOLVE_DUR;
            if (q > 0) dis = q >= 1 ? 1 : q * q * (3 - 2 * q);
            if (dis > 0) {
              outPos[i3] += dis * (0.9 + Math.abs(arc[i * 2]) * 1.4);
              outPos[i3 + 1] += dis * (0.7 + arc[i * 2 + 1] * 0.9 + Math.sin(time * 2 + phase[i] * 30) * 0.15);
              outPos[i3 + 2] += dis * arc[i * 2] * 0.7;
            }
          }
          const fadeIn = Math.min(1, age * 14);
          if (fog) {
            alphaArr[i] = fadeIn * Math.exp(-age * 1.8) * 0.055;
            sizeArr[i] = 0.12 + age * 0.3;
          } else {
            alphaArr[i] = fadeIn * (0.3 + 0.7 * e) * (1 - dis);
            sizeArr[i] = 0.05 * (1 - 0.55 * dis);
          }
        }
        posAttr.needsUpdate = colAttr.needsUpdate = sizeAttr.needsUpdate = alphaAttr.needsUpdate = true;

        if (t > END_AT) {          // everything has faded: clean slate
          state = "idle";
          alphaArr.fill(0);
          alphaAttr.needsUpdate = true;
          statusEl.textContent = "Click the bottle to spray again";
        }
      }

      let zoom = 1;
      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
        const dist = 4.9 / (half * Math.min(1, camera.aspect)) / zoom; // frame ~9.8 units across
        camera.position.set(0, 0.3, dist);
        camera.lookAt(0, 0.3, 0);
        camera.updateProjectionMatrix();
        mistMat.uniforms["uScale"].value = renderer.domElement.height / (2 * half);
      };
      const resizeObserver = new ResizeObserver(resize);
      resizeObserver.observe(el);
      resize();

      // zoom: mouse wheel, pinch, double-click to reset
      const pointers = new Map();
      let pinchDist = 0;
      const setZoom = (z) => { zoom = clamp(z, 0.7, 4); resize(); };
      listen("wheel", (e) => { e.preventDefault(); setZoom(zoom * Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
      listen("dblclick", () => setZoom(1));
      listen("pointerdown", (e) => { pointers.set(e.pointerId, [e.clientX, e.clientY]); pinchDist = 0; });
      const dropPointer = (e) => { pointers.delete(e.pointerId); pinchDist = 0; };
      listen("pointerup", dropPointer);
      listen("pointercancel", dropPointer);
      listen("pointermove", (e) => {
        if (!pointers.has(e.pointerId)) return;
        pointers.set(e.pointerId, [e.clientX, e.clientY]);
        if (pointers.size === 2) {
          const [a, b] = [...pointers.values()];
          const d = Math.hypot(a[0] - b[0], a[1] - b[1]);
          if (pinchDist) setZoom(zoom * (d / pinchDist));
          pinchDist = d;
        }
      });

      listen("click", (e) => {
        const where = over(e.clientX, e.clientY);
        if (where === "cap") {
          capGoal = capGoal === 0 ? 1 : 0;
          kick(capGoal === 1 ? 0.5 : 0.4);
        } else if (where === "bottle" && capGoal === 1) {
          requestSpray();
        }
      });

      listen("pointermove", (e) => {
        if (pointers.size > 1) return;
        const where = over(e.clientX, e.clientY);
        el.style.cursor = where === "cap" || (where === "bottle" && capGoal === 1) ? "pointer" : "default";
        if (where === "bottle" || (where === "cap" && capGoal === 0)) {
          if (lastX !== null) yawTarget += (e.clientX - lastX) * 0.014;
          lastX = e.clientX;
        } else {
          lastX = null;
        }
      });
      listen("pointerleave", () => { lastX = null; el.style.cursor = "default"; });

      let stopped = false, raf = 0;
      const clock = new THREE.Clock();
      function tick() {
        if (stopped) return;
        raf = requestAnimationFrame(tick);
        const dt = Math.min(clock.getDelta(), 0.05) || 0.016;
        time += dt;

        const k = 1 - Math.exp(-dt * 6);
        bottle.rotation.y += (yawTarget - bottle.rotation.y) * k;
        bottle.rotation.x += (pitchTarget - bottle.rotation.x) * k;
        bottle.position.y = -0.55 + Math.sin(time * 1.2) * 0.03;

        // big and centred at rest; slides far left, smaller, while it sprays
        const away = state !== "idle";
        const kv = 1 - Math.exp(-dt * 3.2);
        rig.position.x += ((away ? -3.15 : 0) - rig.position.x) * kv;
        rigScale += ((away ? 0.9 : 1.55) - rigScale) * kv;
        rig.scale.setScalar(rigScale);
        leftness = clamp(rig.position.x / -3.15, 0, 1);
        shadow.rotation.y = bottle.rotation.y;

        capT += Math.sign(capGoal - capT) * Math.min(Math.abs(capGoal - capT), dt * 1.4);
        const lift = smooth(0, 0.45, capT), slide = smooth(0.35, 1, capT);
        const capDx = THREE.MathUtils.lerp(1.95, 0.5, leftness), capDy = THREE.MathUtils.lerp(0.55, -1.0, leftness);
        cap.position.set(-slide * capDx, capClosedY + lift * 0.7 - slide * capDy, 0);
        cap.rotation.z = slide * 0.5;

        if (pumpPhase < 1) pumpPhase = Math.min(1, pumpPhase + dt * 4.5);
        pump.position.y = -Math.sin(pumpPhase * Math.PI) * 0.1;

        const yaw = bottle.rotation.y, pitch = bottle.rotation.x;
        const omega = (yaw - lq.prevYaw) / dt, pitchRate = (pitch - lq.prevPitch) / dt;
        lq.v1 += clamp(omega - lq.prevOmega, -3, 3) * 0.7;
        lq.v2 += clamp(pitchRate - lq.prevPitchRate, -3, 3) * 0.9;
        lq.prevYaw = yaw; lq.prevPitch = pitch; lq.prevOmega = omega; lq.prevPitchRate = pitchRate;
        invQ.copy(bottle.quaternion).invert();
        gUp.set(0, 1, 0).applyQuaternion(invQ);
        lq.vtx += (45 * (-gUp.x / gUp.y - lq.tx) - 6.5 * lq.vtx) * dt; lq.tx += lq.vtx * dt;
        lq.vtz += (45 * (-gUp.z / gUp.y - lq.tz) - 6.5 * lq.vtz) * dt; lq.tz += lq.vtz * dt;
        lq.v1 += (-81 * lq.q1 - 2.2 * lq.v1) * dt; lq.q1 = clamp(lq.q1 + lq.v1 * dt, -0.17, 0.17);
        lq.v2 += (-121 * lq.q2 - 2.6 * lq.v2) * dt; lq.q2 = clamp(lq.q2 + lq.v2 * dt, -0.13, 0.13);
        const larr = liquidPos.array;
        for (let i = 0; i < larr.length; i += 3) {
          const x = liquidRest[i], y0 = liquidRest[i + 1], z = liquidRest[i + 2];
          const w = smooth(-0.15 * LH, 0.5 * LH, y0);
          larr[i + 1] = y0 + clamp(lq.tx * x + lq.tz * z + lq.q1 * Math.sin((Math.PI * x) / LW) + lq.q2 * Math.sin((Math.PI * z) / LD), -0.22, 0.22) * w;
        }
        liquidPos.needsUpdate = true;
        liquidGeo.computeVertexNormals();

        updateAmbient(dt);
        updateParticles(dt);

        renderer.render(scene, camera);
        el.dataset.sceneReady = "true";
      }
      tick();
      return {
        spray: requestSpray,
        dispose() {
          stopped = true;
          cancelAnimationFrame(raf);
          events.abort();
          resizeObserver.disconnect();
          themeWatch.disconnect();
          schemeMq?.removeEventListener?.("change", applyBackground);
          const textures = new Set([bgTex, envTexture, knurlTex, logoTex, printTex, shadowTex, glowTex]);
          for (const root of [scene, studio]) root.traverse(object => {
            object.geometry?.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach(material => {
              if (!material) return;
              Object.values(material).forEach(value => { if (value?.isTexture) textures.add(value); });
              material.dispose();
            });
          });
          textures.forEach(texture => texture?.dispose());
          pmrem.dispose();
          renderer.dispose();
          renderer.domElement.remove();
          delete el.dataset.sceneReady;
        },
      };
    }

