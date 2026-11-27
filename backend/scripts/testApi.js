// Automated API Verification Test Suite for Navaratna's Backend

const BASE_URL = 'http://localhost:5000/api';

async function runTests() {
  console.log('========================================================');
  console.log("NAVARATNA'S BACKEND REST API AUTOMATED VERIFICATION SUITE");
  console.log('========================================================\n');

  let passed = 0;
  let failed = 0;

  async function assert(name, fn) {
    try {
      await fn();
      console.log(`PASS: ${name}`);
      passed++;
    } catch (err) {
      console.error(`FAIL: ${name}`);
      console.error(`      Error: ${err.message}`);
      failed++;
    }
  }

  // 1. Health Check
  await assert('GET /api/health returns 200 and healthy message', async () => {
    const res = await fetch(`${BASE_URL}/health`);
    const data = await res.json();
    if (res.status !== 200 || !data.success) {
      throw new Error(`Expected status 200, got ${res.status}: ${JSON.stringify(data)}`);
    }
  });

  // 2. Menu Read All
  let sampleItem = null;
  await assert('GET /api/menu returns array of royal dishes', async () => {
    const res = await fetch(`${BASE_URL}/menu`);
    const data = await res.json();
    if (res.status !== 200 || !data.success || !Array.isArray(data.data) || data.data.length < 8) {
      throw new Error(`Expected at least 8 items, got: ${data.data?.length}`);
    }
    sampleItem = data.data[0];
  });

  // 3. Menu Single Item Read
  await assert('GET /api/menu/:id returns the single dish', async () => {
    if (!sampleItem) throw new Error('No sample item available');
    const res = await fetch(`${BASE_URL}/menu/${sampleItem._id}`);
    const data = await res.json();
    if (res.status !== 200 || data.data.name !== sampleItem.name) {
      throw new Error(`Expected ${sampleItem.name}, got ${data.data?.name}`);
    }
  });

  // 4. Menu Create, Update, Delete
  let createdMenuId = null;
  await assert('POST /api/menu creates a new dish', async () => {
    const res = await fetch(`${BASE_URL}/menu`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Temporary Test Kulfi',
        description: 'Rich royal saffron pistachio kulfi',
        price: 180,
        image: 'https://example.com/kulfi.jpg',
        category: 'Traditional Desserts',
        prepTime: '5 mins',
        isVeg: true
      })
    });
    const data = await res.json();
    if (res.status !== 201 || !data.success) {
      throw new Error(`Failed to create dish: ${JSON.stringify(data)}`);
    }
    createdMenuId = data.data._id;
  });

  await assert('PUT /api/menu/:id updates the dish price', async () => {
    const res = await fetch(`${BASE_URL}/menu/${createdMenuId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ price: 210 })
    });
    const data = await res.json();
    if (res.status !== 200 || data.data.price !== 210) {
      throw new Error(`Expected updated price 210, got ${data.data?.price}`);
    }
  });

  await assert('DELETE /api/menu/:id deletes the temporary dish', async () => {
    const res = await fetch(`${BASE_URL}/menu/${createdMenuId}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.status !== 200 || !data.success) {
      throw new Error(`Failed to delete dish: ${JSON.stringify(data)}`);
    }
  });

  // 5. Customer CRUD
  let testCustomerId = null;
  await assert('POST /api/customers creates customer record', async () => {
    const res = await fetch(`${BASE_URL}/customers`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Aryavart Rajput',
        mobileNumber: '9988776655',
        address: 'Villa 12, Heritage Enclave, Jaipur'
      })
    });
    const data = await res.json();
    if (res.status !== 201 || !data.success) {
      throw new Error(`Failed to create customer: ${JSON.stringify(data)}`);
    }
    testCustomerId = data.data._id;
  });

  await assert('GET /api/customers/:id retrieves customer', async () => {
    const res = await fetch(`${BASE_URL}/customers/${testCustomerId}`);
    const data = await res.json();
    if (res.status !== 200 || data.data.mobileNumber !== '9988776655') {
      throw new Error(`Expected mobile 9988776655, got ${data.data?.mobileNumber}`);
    }
  });

  await assert('PUT /api/customers/:id updates customer address', async () => {
    const res = await fetch(`${BASE_URL}/customers/${testCustomerId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address: 'Villa 14, Royal Crest, Jaipur' })
    });
    const data = await res.json();
    if (res.status !== 200 || !data.data.address.includes('Villa 14')) {
      throw new Error(`Address update failed: ${JSON.stringify(data)}`);
    }
  });

  await assert('DELETE /api/customers/:id deletes test customer', async () => {
    const res = await fetch(`${BASE_URL}/customers/${testCustomerId}`, { method: 'DELETE' });
    const data = await res.json();
    if (res.status !== 200 || !data.success) {
      throw new Error(`Delete customer failed: ${JSON.stringify(data)}`);
    }
  });

  // 6. Order Validation Tests
  await assert('POST /api/orders rejects empty items array with 400', async () => {
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Test User',
        mobileNumber: '9876543210',
        deliveryAddress: 'Flat 101, Test Road',
        items: []
      })
    });
    if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
  });

  await assert('POST /api/orders rejects invalid 7-digit mobile with 400', async () => {
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Test User',
        mobileNumber: '1234567',
        deliveryAddress: 'Flat 101, Test Road',
        items: [{ menuItemId: sampleItem._id, quantity: 1 }]
      })
    });
    if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
  });

  await assert('POST /api/orders rejects negative or 0 quantity with 400', async () => {
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Test User',
        mobileNumber: '9876543210',
        deliveryAddress: 'Flat 101, Test Road',
        items: [{ menuItemId: sampleItem._id, quantity: 0 }]
      })
    });
    if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
  });

  await assert('POST /api/orders rejects nonexistent menuItem ID with 404', async () => {
    const fakeObjectId = '507f1f77bcf86cd799439011';
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Test User',
        mobileNumber: '9876543210',
        deliveryAddress: 'Flat 101, Test Road',
        items: [{ menuItemId: fakeObjectId, quantity: 1 }]
      })
    });
    if (res.status !== 404) throw new Error(`Expected status 404, got ${res.status}`);
  });

  // 7. Authoritative Total & Client Price Tampering Test
  let createdOrder = null;
  const testIdempotencyKey = `IDEMP-${Date.now()}`;
  await assert('POST /api/orders ignores client price tampering and calculates authoritative total from DB', async () => {
    // Menu item is Navaratna Shahi Korma: price in DB is 360.
    // Client attempts to send fake price: 10 INR!
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Vikramaditya Sharma',
        mobileNumber: '9876543210',
        deliveryAddress: 'Flat 402, Royal Palms, Connaught Place, New Delhi',
        idempotencyKey: testIdempotencyKey,
        items: [
          {
            menuItemId: sampleItem._id,
            price: 10, // Tampered fake price!
            quantity: 2
          }
        ]
      })
    });
    const data = await res.json();
    if (res.status !== 201 || !data.success) {
      throw new Error(`Order placement failed: ${JSON.stringify(data)}`);
    }

    // Expected authoritative math:
    // Unit price = sampleItem.price (360)
    // Subtotal = 360 * 2 = 720
    // Tax = Math.round(720 * 0.05) = 36
    // Delivery fee = 720 >= 499 ? 0 : 40 -> 0
    // Total = 720 + 36 = 756
    const expectedSubtotal = sampleItem.price * 2;
    const expectedTax = Math.round(expectedSubtotal * 0.05);
    const expectedDelivery = expectedSubtotal >= 499 ? 0 : 40;
    const expectedTotal = expectedSubtotal + expectedTax + expectedDelivery;

    if (data.data.itemsSubtotal !== expectedSubtotal) {
      throw new Error(`Server trusted client price! Expected subtotal ${expectedSubtotal}, got ${data.data.itemsSubtotal}`);
    }
    if (data.data.totalAmount !== expectedTotal) {
      throw new Error(`Authoritative total mismatch: expected ${expectedTotal}, got ${data.data.totalAmount}`);
    }

    createdOrder = data.data;
  });

  // 8. Idempotency test
  await assert('POST /api/orders with duplicate idempotency key returns original order without duplicate creation', async () => {
    const res = await fetch(`${BASE_URL}/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        customerName: 'Vikramaditya Sharma',
        mobileNumber: '9876543210',
        deliveryAddress: 'Flat 402, Royal Palms, Connaught Place, New Delhi',
        idempotencyKey: testIdempotencyKey,
        items: [{ menuItemId: sampleItem._id, quantity: 2 }]
      })
    });
    const data = await res.json();
    if (res.status !== 200 || data.data.orderId !== createdOrder.orderId) {
      throw new Error(`Expected idempotent retrieval of ${createdOrder.orderId}, got status ${res.status}`);
    }
  });

  // 9. Order Read & Status Update
  await assert('GET /api/orders/:id retrieves order by custom orderId', async () => {
    const res = await fetch(`${BASE_URL}/orders/${createdOrder.orderId}`);
    const data = await res.json();
    if (res.status !== 200 || data.data.orderId !== createdOrder.orderId) {
      throw new Error(`Failed to retrieve order: ${JSON.stringify(data)}`);
    }
  });

  await assert('PUT /api/orders/:id/status updates status to "Preparing"', async () => {
    const res = await fetch(`${BASE_URL}/orders/${createdOrder.orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Preparing' })
    });
    const data = await res.json();
    if (res.status !== 200 || data.data.status !== 'Preparing') {
      throw new Error(`Failed to update status: ${JSON.stringify(data)}`);
    }
  });

  await assert('PUT /api/orders/:id/status rejects invalid status with 400', async () => {
    const res = await fetch(`${BASE_URL}/orders/${createdOrder.orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'RandomInvalidStatus' })
    });
    if (res.status !== 400) throw new Error(`Expected status 400, got ${res.status}`);
  });

  // 10. 404 handler
  await assert('GET /api/nonexistent-route returns 404 JSON', async () => {
    const res = await fetch(`${BASE_URL}/nonexistent-route`);
    const data = await res.json();
    if (res.status !== 404 || data.success !== false) {
      throw new Error(`Expected 404, got ${res.status}`);
    }
  });

  console.log('\n========================================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('========================================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests().catch((err) => {
  console.error('Fatal test error:', err);
  process.exit(1);
});
