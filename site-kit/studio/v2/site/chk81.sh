cat > /tmp/p.txt <<"E"
8 https://everprosperous-invoices.base44.app
16 https://ever-prosperous-inventory-f5ed433d.base44.app
17 https://ever-prosperous-maintenance-a01d94cf.base44.app
19 https://ever-prosperous-fleet-ad780af3.base44.app
20 https://ever-prosperous-checklists-new-dc1b4deb.base44.app
22 https://ever-prosperous-purchase-orders-b220406d.base44.app
25 https://ever-prosperous-collections-b2a1ed92.base44.app
27 https://ever-prosperous-cash-flow-6d9dd706.base44.app
29 https://ever-prosperous-receipts-d7ee8818.base44.app
30 https://ever-prosperous-contractors-3f024d94.base44.app
31 https://ever-prosperous-waivers-513fee42.base44.app
33 https://ever-prosperous-sops-a0eb056a.base44.app
36 https://ever-prosperous-handbooks-8cf632fa.base44.app
37 https://ever-prosperous-bill-of-lading-1100587e.base44.app
38 https://ever-prosperous-bill-of-materials-61cb7833.base44.app
39 https://ever-prosperous-non-conformance-ca-f8f5e08a.base44.app
40 https://ever-prosperous-commercial-invoice-5337fbb0.base44.app
41 https://ever-prosperous-fleet-mileage-new-16377e56.base44.app
43 https://ever-prosperous-shipping-packing-s-4e75394f.base44.app
44 https://ever-prosperous-preventive-maintenan-8276970e.base44.app
45 https://ever-prosperous-purchase-orders-new-be8c52ac.base44.app
46 https://ever-prosperous-quality-control-aql-bb2594e9.base44.app
47 https://ever-prosperous-receiving-rma-retu-e957792c.base44.app
49 https://ever-prosperous-warehouse-bin-cycl-195e62b5.base44.app
51 https://ever-prosperous-reorder-point-par-e8e373c5.base44.app
53 https://ever-prosperous-case-to-unit-margin-8f5fc08a.base44.app
56 https://ever-prosperous-storefront-door-si-2570031b.base44.app
57 https://ever-prosperous-floor-section-host-308024c2.base44.app
58 https://ever-prosperous-food-waste-shrink-61cb7989.base44.app
59 https://ever-prosperous-kitchen-prep-par-s-c406ddf8.base44.app
60 https://ever-prosperous-bulk-to-repack-unit-8c6df2ad.base44.app
61 https://ever-prosperous-sale-signs-promo-p-f9dc3684.base44.app
62 https://ever-prosperous-shelf-tag-barcode-b3c09960.base44.app
63 https://ever-prosperous-receiving-shipment-c0e50540.base44.app
64 https://ever-prosperous-retail-exchange-st-be8c5411.base44.app
65 https://ever-prosperous-cash-register-till-daf95907.base44.app
66 https://ever-prosperous-shift-tip-pool-calcu-91b08b76.base44.app
67 https://ever-prosperous-associate-onboarding-86de5716.base44.app
68 https://ever-prosperous-takeout-delivery-b-1ecfcd8b.base44.app
69 https://ever-prosperous-impulse-zone-endca-e30b2b70.base44.app
70 https://ever-prosperous-staff-schedule-lab-033e76c7.base44.app
72 https://ever-prosperous-retail-schedule-pa-4e753c77.base44.app
73 https://ever-prosperous-seasonal-store-calen-e2a8b903.base44.app
74 https://ever-prosperous-store-opening-lock-beb26591.base44.app
E
H=https://everprosperous-business-studios.base44.app/api/ep-site-icon
while read n u; do
 v=$(curl -s -A curl/8 "$H?site=$n&meta=1" | python3 -c "import json,sys,re;print(re.sub(r'\D','',json.load(sys.stdin)['updated'])[:14])")
 h=$(curl -s -A curl/8 $u/)
 l=$(echo "$h"|grep -c 'data-ep-logo'); o=$(echo "$h"|grep -c "share/og.png?v=$v"); i=$(echo "$h"|grep -c "icon-32.png?v=$v")
 f=$(curl -s -o /dev/null -w '%{redirect_url}' -A curl/8 "$u/favicon.ico?r=$RANDOM"|grep -c "v=$v")
 g=$(curl -s -o /dev/null -w '%{http_code}' -A curl/8 "$u/share/og.png?v=$v")
 ok=OK; [ "$l$o$i$f$g" = 1111200 ] || [ $l -ge 1 -a $o -ge 1 -a $i -ge 1 -a $f = 1 -a $g = 200 ] || ok=FAIL
 echo "$n $ok logo=$l og=$o tab=$i fav=$f ogimg=$g"
done < /tmp/p.txt > /tmp/res.txt; grep -c " OK " /tmp/res.txt; grep FAIL /tmp/res.txt
