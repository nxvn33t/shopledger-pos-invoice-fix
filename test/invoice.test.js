'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(id, name, sku, price, qty, hsn, gstRate) {
  return { id, name, sku, price, qty, hsn, gstRate };
}

function figures(order) {
  return {
    invoice: invoice.computeInvoiceFigures(order),
    checkout: pricing.computeTotals(order.items, order.coupon)
  };
}

function summary(result) {
  return {
    subtotal: result.subtotal,
    discount: result.discount,
    tax: result.tax,
    cgst: result.cgst,
    sgst: result.sgst,
    total: result.total
  };
}

test('CURRENT BEHAVIOUR: #1001 with 5% and 12% items and no coupon', () => {
  const order = {
    id: 1001,
    coupon: '',
    items: [
      item(1, 'Indrayani Basmati Rice 5kg', 'GRN-001', 640, 1, '1006', 5),
      item(6, 'A2 Gir Cow Ghee 500ml', 'DRY-001', 450, 2, '0405', 12)
    ]
  };
  const result = figures(order);

  assert.deepEqual(summary(result.invoice), {
    subtotal: 1540, discount: 0, tax: 140, cgst: 70, sgst: 70, total: 1680
  });
  assert.deepEqual(result.invoice.rows.map(({ hsn, gstPercent, lineTax }) => ({ hsn, gstPercent, lineTax })), [
    { hsn: '1006', gstPercent: 5, lineTax: 32 },
    { hsn: '0405', gstPercent: 12, lineTax: 108 }
  ]);
  assert.deepEqual(summary(result.checkout), {
    subtotal: 1540, discount: 0, tax: 140, cgst: 70, sgst: 70, total: 1680
  });
});

test('FIXED BEHAVIOUR: #1002 SAVE10 is applied before tax', () => {
  const order = {
    id: 1002,
    coupon: 'SAVE10',
    items: [
      item(1, 'Indrayani Basmati Rice 5kg', 'GRN-001', 640, 1, '1006', 5),
      item(4, 'Cold-Pressed Sunflower Oil 1L', 'OIL-001', 190, 2, '1512', 5)
    ]
  };
  const result = figures(order);

  assert.deepEqual(summary(result.invoice), {
    subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9
  });
  assert.deepEqual(summary(result.checkout), {
    subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9
  });
});

test('FIXED BEHAVIOUR: #1004 SAVE10 observes its ₹150 cap before tax', () => {
  const order = {
    id: 1004,
    coupon: 'SAVE10',
    items: [
      item(5, 'Cold-Pressed Groundnut Oil 5L', 'OIL-002', 1120, 2, '1508', 5)
    ]
  };
  const result = figures(order);

  assert.deepEqual(summary(result.invoice), {
    subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5
  });
  assert.deepEqual(summary(result.checkout), {
    subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5
  });
});

test('CURRENT BEHAVIOUR: #1008 with 18% items and no coupon', () => {
  const order = {
    id: 1008,
    coupon: '',
    items: [
      item(8, 'Assam CTC Masala Chai 250g', 'BEV-001', 140, 1, '0902', 18),
      item(12, 'Kokum Sherbet Concentrate 750ml', 'BEV-003', 180, 2, '2106', 18)
    ]
  };
  const result = figures(order);

  assert.deepEqual(summary(result.invoice), {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590
  });
  assert.deepEqual(summary(result.checkout), {
    subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590
  });
});

test('invoice matches checkout subtotal, coupon, HSN GST and total', () => {
  const orders = [
    {
      id: 1001,
      coupon: '',
      items: [
        item(1, 'Indrayani Basmati Rice 5kg', 'GRN-001', 640, 1, '1006', 5),
        item(6, 'A2 Gir Cow Ghee 500ml', 'DRY-001', 450, 2, '0405', 12)
      ]
    },
    {
      id: 1002,
      coupon: 'SAVE10',
      items: [
        item(1, 'Indrayani Basmati Rice 5kg', 'GRN-001', 640, 1, '1006', 5),
        item(4, 'Cold-Pressed Sunflower Oil 1L', 'OIL-001', 190, 2, '1512', 5)
      ]
    },
    {
      id: 1004,
      coupon: 'SAVE10',
      items: [
        item(5, 'Cold-Pressed Groundnut Oil 5L', 'OIL-002', 1120, 2, '1508', 5)
      ]
    },
    {
      id: 1008,
      coupon: '',
      items: [
        item(8, 'Assam CTC Masala Chai 250g', 'BEV-001', 140, 1, '0902', 18),
        item(12, 'Kokum Sherbet Concentrate 750ml', 'BEV-003', 180, 2, '2106', 18)
      ]
    }
  ];

  for (const order of orders) {
    const result = figures(order);
    assert.deepEqual(
      summary(result.invoice),
      summary(result.checkout),
      `invoice should match checkout for order #${order.id}`
    );
  }
});
