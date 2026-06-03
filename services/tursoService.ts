import tursoClient from './databaseService';
import { BouncyCastle, Booking, CastleStatus, PaymentStatus, BookingStatus, Bundle, Package, Enquiry } from '../types';

export class DatabaseService {
  static async testConnection(): Promise<boolean> {
    try {
      const result = await tursoClient.execute('SELECT 1 as test');
      return result.rows.length > 0;
    } catch (error) {
      console.error('Database connection failed:', error);
      return false;
    }
  }

  static async initializeSchema(): Promise<void> {
    const schema = `
      CREATE TABLE IF NOT EXISTS bouncy_castles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        image_url TEXT NOT NULL,
        price_per_hour REAL NOT NULL,
        size TEXT NOT NULL,
        capacity INTEGER NOT NULL,
        status TEXT NOT NULL DEFAULT 'Available',
        theme TEXT NOT NULL,
        category TEXT NOT NULL,
        is_popular INTEGER DEFAULT 0,
        is_upsell INTEGER DEFAULT 0,
        indoors_on_hard_surface INTEGER DEFAULT 0,
        outdoors_on_grass INTEGER DEFAULT 0,
        outdoors_on_dirt_patch INTEGER DEFAULT 0,
        outdoors_on_concrete INTEGER DEFAULT 0,
        outdoors_on_hard_surface INTEGER DEFAULT 0,
        outdoors_on_tarmac INTEGER DEFAULT 0,
        outdoors_under_cover INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id TEXT PRIMARY KEY,
        main_hire_item_id INTEGER NOT NULL,
        add_on_hire_item_ids TEXT,
        customer_name TEXT NOT NULL,
        customer_email TEXT NOT NULL,
        customer_phone TEXT NOT NULL,
        delivery_address TEXT NOT NULL,
        booking_date DATETIME NOT NULL,
        duration_hours INTEGER NOT NULL,
        event_type TEXT NOT NULL,
        delivery_time TEXT NOT NULL,
        collection_time TEXT NOT NULL,
        overnight_hire INTEGER DEFAULT 0,
        setup_surface TEXT NOT NULL,
        access_details TEXT,
        has_steps INTEGER DEFAULT 0,
        power_distance TEXT,
        hire_cost REAL NOT NULL,
        delivery_fee REAL NOT NULL,
        overnight_fee REAL NOT NULL,
        deposit_paid REAL DEFAULT 0,
        payment_status TEXT NOT NULL DEFAULT 'Pending',
        booking_status TEXT NOT NULL DEFAULT 'Pending',
        internal_notes TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (main_hire_item_id) REFERENCES bouncy_castles(id)
      );

      CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(booking_date);
      CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(booking_status);
      CREATE INDEX IF NOT EXISTS idx_castles_status ON bouncy_castles(status);

      CREATE TABLE IF NOT EXISTS bundles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        image_url TEXT NOT NULL,
        total_price_per_hour REAL NOT NULL,
        main_item_id INTEGER NOT NULL,
        add_on_item_ids TEXT,
        is_popular INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (main_item_id) REFERENCES bouncy_castles(id)
      );

      CREATE TABLE IF NOT EXISTS packages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        description TEXT NOT NULL,
        image_url TEXT NOT NULL,
        price_per_hour REAL NOT NULL,
        includes TEXT NOT NULL,
        category TEXT NOT NULL,
        is_popular INTEGER DEFAULT 0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS enquiries (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT,
        event_type TEXT,
        event_date DATE,
        message TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'New',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
      CREATE INDEX IF NOT EXISTS idx_enquiries_date ON enquiries(created_at);
      CREATE INDEX IF NOT EXISTS idx_bundles_popular ON bundles(is_popular);
      CREATE INDEX IF NOT EXISTS idx_packages_popular ON packages(is_popular);
    `;

    try {
      const statements = schema.split(';').filter(stmt => stmt.trim());
      for (const statement of statements) {
        if (statement.trim()) {
          await tursoClient.execute(statement);
        }
      }
      console.log('Database schema initialized successfully');
    } catch (error) {
      console.error('Failed to initialize database schema:', error);
      throw error;
    }
  }

  static async getBouncyCastles(): Promise<BouncyCastle[]> {
    try {
      const result = await tursoClient.execute('SELECT * FROM bouncy_castles ORDER BY name');
      return result.rows.map(row => ({
        id: row.id as number,
        name: row.name as string,
        description: row.description as string,
        imageUrl: row.image_url as string,
        pricePerHour: row.price_per_hour as number,
        size: row.size as string,
        capacity: row.capacity as number,
        status: row.status as CastleStatus,
        theme: JSON.parse(row.theme as string),
        category: row.category as string,
        isPopular: Boolean(row.is_popular),
        isUpsell: Boolean(row.is_upsell),
        surfaceSuitability: {
          indoorsOnHardSurface: Boolean(row.indoors_on_hard_surface),
          outdoorsOnGrass: Boolean(row.outdoors_on_grass),
          outdoorsOnDirtPatch: Boolean(row.outdoors_on_dirt_patch),
          outdoorsOnConcrete: Boolean(row.outdoors_on_concrete),
          outdoorsOnHardSurface: Boolean(row.outdoors_on_hard_surface),
          outdoorsOnTarmac: Boolean(row.outdoors_on_tarmac),
          outdoorsUnderCover: Boolean(row.outdoors_under_cover),
        }
      }));
    } catch (error) {
      console.error('Failed to fetch bouncy castles:', error);
      throw error;
    }
  }

  static async createBouncyCastle(castle: Omit<BouncyCastle, 'id'>): Promise<BouncyCastle> {
    try {
      const result = await tursoClient.execute({
        sql: `
          INSERT INTO bouncy_castles (
            name, description, image_url, price_per_hour, size, capacity, status,
            theme, category, is_popular, is_upsell,
            indoors_on_hard_surface, outdoors_on_grass, outdoors_on_dirt_patch,
            outdoors_on_concrete, outdoors_on_hard_surface, outdoors_on_tarmac,
            outdoors_under_cover
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          castle.name,
          castle.description,
          castle.imageUrl,
          castle.pricePerHour,
          castle.size,
          castle.capacity,
          castle.status,
          JSON.stringify(castle.theme),
          castle.category,
          castle.isPopular ? 1 : 0,
          castle.isUpsell ? 1 : 0,
          castle.surfaceSuitability.indoorsOnHardSurface ? 1 : 0,
          castle.surfaceSuitability.outdoorsOnGrass ? 1 : 0,
          castle.surfaceSuitability.outdoorsOnDirtPatch ? 1 : 0,
          castle.surfaceSuitability.outdoorsOnConcrete ? 1 : 0,
          castle.surfaceSuitability.outdoorsOnHardSurface ? 1 : 0,
          castle.surfaceSuitability.outdoorsOnTarmac ? 1 : 0,
          castle.surfaceSuitability.outdoorsUnderCover ? 1 : 0,
        ]
      });

      return {
        ...castle,
        id: Number(result.lastInsertRowid)
      };
    } catch (error) {
      console.error('Failed to create bouncy castle:', error);
      throw error;
    }
  }

  static async updateBouncyCastle(id: number, castle: Partial<BouncyCastle>): Promise<BouncyCastle> {
    try {
      const updateFields = [];
      const args = [];

      if (castle.name !== undefined) {
        updateFields.push('name = ?');
        args.push(castle.name);
      }
      if (castle.description !== undefined) {
        updateFields.push('description = ?');
        args.push(castle.description);
      }
      if (castle.imageUrl !== undefined) {
        updateFields.push('image_url = ?');
        args.push(castle.imageUrl);
      }
      if (castle.pricePerHour !== undefined) {
        updateFields.push('price_per_hour = ?');
        args.push(castle.pricePerHour);
      }
      if (castle.size !== undefined) {
        updateFields.push('size = ?');
        args.push(castle.size);
      }
      if (castle.capacity !== undefined) {
        updateFields.push('capacity = ?');
        args.push(castle.capacity);
      }
      if (castle.status !== undefined) {
        updateFields.push('status = ?');
        args.push(castle.status);
      }
      if (castle.theme !== undefined) {
        updateFields.push('theme = ?');
        args.push(JSON.stringify(castle.theme));
      }
      if (castle.category !== undefined) {
        updateFields.push('category = ?');
        args.push(castle.category);
      }
      if (castle.isPopular !== undefined) {
        updateFields.push('is_popular = ?');
        args.push(castle.isPopular ? 1 : 0);
      }
      if (castle.isUpsell !== undefined) {
        updateFields.push('is_upsell = ?');
        args.push(castle.isUpsell ? 1 : 0);
      }
      if (castle.surfaceSuitability !== undefined) {
        updateFields.push('indoors_on_hard_surface = ?, outdoors_on_grass = ?, outdoors_on_dirt_patch = ?, outdoors_on_concrete = ?, outdoors_on_hard_surface = ?, outdoors_on_tarmac = ?, outdoors_under_cover = ?');
        args.push(
          castle.surfaceSuitability.indoorsOnHardSurface ? 1 : 0,
          castle.surfaceSuitability.outdoorsOnGrass ? 1 : 0,
          castle.surfaceSuitability.outdoorsOnDirtPatch ? 1 : 0,
          castle.surfaceSuitability.outdoorsOnConcrete ? 1 : 0,
          castle.surfaceSuitability.outdoorsOnHardSurface ? 1 : 0,
          castle.surfaceSuitability.outdoorsOnTarmac ? 1 : 0,
          castle.surfaceSuitability.outdoorsUnderCover ? 1 : 0
        );
      }

      updateFields.push('updated_at = CURRENT_TIMESTAMP');

      await tursoClient.execute({
        sql: `UPDATE bouncy_castles SET ${updateFields.join(', ')} WHERE id = ?`,
        args: [...args, id]
      });

      // Return the updated castle
      const result = await tursoClient.execute({
        sql: 'SELECT * FROM bouncy_castles WHERE id = ?',
        args: [id]
      });

      const updatedCastle = result.rows[0];
      return {
        id: updatedCastle.id as number,
        name: updatedCastle.name as string,
        description: updatedCastle.description as string,
        imageUrl: updatedCastle.image_url as string,
        pricePerHour: updatedCastle.price_per_hour as number,
        size: updatedCastle.size as string,
        capacity: updatedCastle.capacity as number,
        status: updatedCastle.status as CastleStatus,
        theme: JSON.parse(updatedCastle.theme as string),
        category: updatedCastle.category as string,
        isPopular: Boolean(updatedCastle.is_popular),
        isUpsell: Boolean(updatedCastle.is_upsell),
        surfaceSuitability: {
          indoorsOnHardSurface: Boolean(updatedCastle.indoors_on_hard_surface),
          outdoorsOnGrass: Boolean(updatedCastle.outdoors_on_grass),
          outdoorsOnDirtPatch: Boolean(updatedCastle.outdoors_on_dirt_patch),
          outdoorsOnConcrete: Boolean(updatedCastle.outdoors_on_concrete),
          outdoorsOnHardSurface: Boolean(updatedCastle.outdoors_on_hard_surface),
          outdoorsOnTarmac: Boolean(updatedCastle.outdoors_on_tarmac),
          outdoorsUnderCover: Boolean(updatedCastle.outdoors_under_cover),
        }
      };
    } catch (error) {
      console.error('Failed to update bouncy castle:', error);
      throw error;
    }
  }

  static async deleteBouncyCastle(id: number): Promise<void> {
    try {
      await tursoClient.execute({
        sql: 'DELETE FROM bouncy_castles WHERE id = ?',
        args: [id]
      });
    } catch (error) {
      console.error('Failed to delete bouncy castle:', error);
      throw error;
    }
  }

  static async getBookings(): Promise<Booking[]> {
    try {
      const result = await tursoClient.execute('SELECT * FROM bookings ORDER BY booking_date DESC');
      return result.rows.map(row => ({
        id: row.id as string,
        mainHireItemId: row.main_hire_item_id as number,
        addOnHireItemIds: row.add_on_hire_item_ids ? JSON.parse(row.add_on_hire_item_ids as string) : [],
        customerName: row.customer_name as string,
        customerEmail: row.customer_email as string,
        customerPhone: row.customer_phone as string,
        deliveryAddress: row.delivery_address as string,
        bookingDate: new Date(row.booking_date as string),
        durationHours: row.duration_hours as number,
        eventType: row.event_type as string,
        deliveryTime: row.delivery_time as string,
        collectionTime: row.collection_time as string,
        overnightHire: Boolean(row.overnight_hire),
        setupSurface: row.setup_surface as string,
        accessDetails: row.access_details as string || '',
        hasSteps: Boolean(row.has_steps),
        powerDistance: row.power_distance as string || '',
        hireCost: row.hire_cost as number,
        deliveryFee: row.delivery_fee as number,
        overnightFee: row.overnight_fee as number,
        depositPaid: row.deposit_paid as number,
        paymentStatus: row.payment_status as PaymentStatus,
        bookingStatus: row.booking_status as BookingStatus,
        internalNotes: row.internal_notes as string || '',
      }));
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
      throw error;
    }
  }

  static async createBooking(booking: Omit<Booking, 'id'>): Promise<Booking> {
    const bookingId = `booking_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      await tursoClient.execute({
        sql: `
          INSERT INTO bookings (
            id, main_hire_item_id, add_on_hire_item_ids, customer_name, customer_email,
            customer_phone, delivery_address, booking_date, duration_hours, event_type,
            delivery_time, collection_time, overnight_hire, setup_surface, access_details,
            has_steps, power_distance, hire_cost, delivery_fee, overnight_fee, deposit_paid,
            payment_status, booking_status, internal_notes
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          bookingId,
          booking.mainHireItemId,
          JSON.stringify(booking.addOnHireItemIds),
          booking.customerName,
          booking.customerEmail,
          booking.customerPhone,
          booking.deliveryAddress,
          booking.bookingDate.toISOString(),
          booking.durationHours,
          booking.eventType,
          booking.deliveryTime,
          booking.collectionTime,
          Number(booking.overnightHire),
          booking.setupSurface,
          booking.accessDetails,
          Number(booking.hasSteps),
          booking.powerDistance,
          booking.hireCost,
          booking.deliveryFee,
          booking.overnightFee,
          booking.depositPaid,
          booking.paymentStatus,
          booking.bookingStatus,
          booking.internalNotes,
        ]
      });

      return {
        ...booking,
        id: bookingId
      };
    } catch (error) {
      console.error('Failed to create booking:', error);
      throw error;
    }
  }

  static async getBundles(): Promise<Bundle[]> {
    try {
      const result = await tursoClient.execute('SELECT * FROM bundles ORDER BY name');
      return result.rows.map(row => ({
        id: row.id as number,
        name: row.name as string,
        description: row.description as string,
        imageUrl: row.image_url as string,
        totalPricePerHour: row.total_price_per_hour as number,
        mainItemId: row.main_item_id as number,
        addOnItemIds: row.add_on_item_ids ? JSON.parse(row.add_on_item_ids as string) : [],
        isPopular: Boolean(row.is_popular),
      }));
    } catch (error) {
      console.error('Failed to fetch bundles:', error);
      throw error;
    }
  }

  static async createBundle(bundle: Omit<Bundle, 'id'>): Promise<Bundle> {
    try {
      const result = await tursoClient.execute({
        sql: `
          INSERT INTO bundles (name, description, image_url, total_price_per_hour, main_item_id, add_on_item_ids, is_popular)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          bundle.name,
          bundle.description,
          bundle.imageUrl,
          bundle.totalPricePerHour,
          bundle.mainItemId,
          JSON.stringify(bundle.addOnItemIds),
          bundle.isPopular ? 1 : 0,
        ]
      });

      return {
        ...bundle,
        id: Number(result.lastInsertRowid)
      };
    } catch (error) {
      console.error('Failed to create bundle:', error);
      throw error;
    }
  }

  static async getPackages(): Promise<Package[]> {
    try {
      const result = await tursoClient.execute('SELECT * FROM packages ORDER BY name');
      return result.rows.map(row => ({
        id: row.id as number,
        name: row.name as string,
        description: row.description as string,
        imageUrl: row.image_url as string,
        pricePerHour: row.price_per_hour as number,
        includes: JSON.parse(row.includes as string),
        category: row.category as string,
        isPopular: Boolean(row.is_popular),
      }));
    } catch (error) {
      console.error('Failed to fetch packages:', error);
      throw error;
    }
  }

  static async createPackage(pkg: Omit<Package, 'id'>): Promise<Package> {
    try {
      const result = await tursoClient.execute({
        sql: `
          INSERT INTO packages (name, description, image_url, price_per_hour, includes, category, is_popular)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          pkg.name,
          pkg.description,
          pkg.imageUrl,
          pkg.pricePerHour,
          JSON.stringify(pkg.includes),
          pkg.category,
          pkg.isPopular ? 1 : 0,
        ]
      });

      return {
        ...pkg,
        id: Number(result.lastInsertRowid)
      };
    } catch (error) {
      console.error('Failed to create package:', error);
      throw error;
    }
  }

  static async updateBooking(id: string, booking: Partial<Booking>): Promise<Booking> {
    try {
      const updateFields = [];
      const args = [];

      if (booking.mainHireItemId !== undefined) {
        updateFields.push('main_hire_item_id = ?');
        args.push(booking.mainHireItemId);
      }
      if (booking.addOnHireItemIds !== undefined) {
        updateFields.push('add_on_hire_item_ids = ?');
        args.push(JSON.stringify(booking.addOnHireItemIds));
      }
      if (booking.bookingDate !== undefined) {
        updateFields.push('booking_date = ?');
        args.push(booking.bookingDate.toISOString());
      }
      if (booking.hireCost !== undefined) {
        updateFields.push('hire_cost = ?');
        args.push(booking.hireCost);
      }
      if (booking.customerName !== undefined) {
        updateFields.push('customer_name = ?');
        args.push(booking.customerName);
      }
      if (booking.customerEmail !== undefined) {
        updateFields.push('customer_email = ?');
        args.push(booking.customerEmail);
      }
      if (booking.customerPhone !== undefined) {
        updateFields.push('customer_phone = ?');
        args.push(booking.customerPhone);
      }
      if (booking.deliveryAddress !== undefined) {
        updateFields.push('delivery_address = ?');
        args.push(booking.deliveryAddress);
      }
      if (booking.bookingStatus !== undefined) {
        updateFields.push('booking_status = ?');
        args.push(booking.bookingStatus);
      }
      if (booking.paymentStatus !== undefined) {
        updateFields.push('payment_status = ?');
        args.push(booking.paymentStatus);
      }

      updateFields.push('updated_at = CURRENT_TIMESTAMP');

      await tursoClient.execute({
        sql: `UPDATE bookings SET ${updateFields.join(', ')} WHERE id = ?`,
        args: [...args, id]
      });

      // Return the updated booking
      const result = await tursoClient.execute({
        sql: 'SELECT * FROM bookings WHERE id = ?',
        args: [id]
      });

      const updatedBooking = result.rows[0];
      return {
        id: updatedBooking.id as string,
        mainHireItemId: updatedBooking.main_hire_item_id as number,
        addOnHireItemIds: JSON.parse(updatedBooking.add_on_hire_item_ids as string),
        bookingDate: new Date(updatedBooking.booking_date as string),
        durationHours: updatedBooking.duration_hours as number,
        hireCost: updatedBooking.hire_cost as number,
        customerName: updatedBooking.customer_name as string,
        customerEmail: updatedBooking.customer_email as string,
        customerPhone: updatedBooking.customer_phone as string,
        deliveryAddress: updatedBooking.delivery_address as string,
        eventType: updatedBooking.event_type as string,
        deliveryTime: updatedBooking.delivery_time as string,
        collectionTime: updatedBooking.collection_time as string,
        overnightHire: Boolean(updatedBooking.overnight_hire),
        setupSurface: updatedBooking.setup_surface as string,
        accessDetails: updatedBooking.access_details as string,
        hasSteps: Boolean(updatedBooking.has_steps),
        powerDistance: updatedBooking.power_distance as string,
        deliveryFee: updatedBooking.delivery_fee as number,
        overnightFee: updatedBooking.overnight_fee as number,
        depositPaid: updatedBooking.deposit_paid as number,
        paymentStatus: updatedBooking.payment_status as PaymentStatus,
        bookingStatus: updatedBooking.booking_status as BookingStatus,
        internalNotes: updatedBooking.internal_notes as string,
      };
    } catch (error) {
      console.error('Failed to update booking:', error);
      throw error;
    }
  }

  static async deleteBooking(id: string): Promise<void> {
    try {
      await tursoClient.execute({
        sql: 'DELETE FROM bookings WHERE id = ?',
        args: [id]
      });
    } catch (error) {
      console.error('Failed to delete booking:', error);
      throw error;
    }
  }

  static async getEnquiries(): Promise<Enquiry[]> {
    try {
      const result = await tursoClient.execute('SELECT * FROM enquiries ORDER BY created_at DESC');
      return result.rows.map(row => ({
        id: row.id as string,
        name: row.name as string,
        email: row.email as string,
        phone: row.phone as string || undefined,
        eventType: row.event_type as string || undefined,
        eventDate: row.event_date ? new Date(row.event_date as string) : undefined,
        message: row.message as string,
        status: row.status as 'New' | 'Contacted' | 'Converted' | 'Closed',
        createdAt: new Date(row.created_at as string),
      }));
    } catch (error) {
      console.error('Failed to fetch enquiries:', error);
      throw error;
    }
  }

  static async createEnquiry(enquiry: Omit<Enquiry, 'id' | 'createdAt'>): Promise<Enquiry> {
    const enquiryId = `enquiry_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    try {
      await tursoClient.execute({
        sql: `
          INSERT INTO enquiries (id, name, email, phone, event_type, event_date, message, status)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          enquiryId,
          enquiry.name,
          enquiry.email,
          enquiry.phone || null,
          enquiry.eventType || null,
          enquiry.eventDate?.toISOString() || null,
          enquiry.message,
          enquiry.status,
        ]
      });

      return {
        ...enquiry,
        id: enquiryId,
        createdAt: new Date(),
      };
    } catch (error) {
      console.error('Failed to create enquiry:', error);
      throw error;
    }
  }

  static async updateEnquiryStatus(id: string, status: 'New' | 'Contacted' | 'Converted' | 'Closed'): Promise<void> {
    try {
      await tursoClient.execute({
        sql: 'UPDATE enquiries SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        args: [status, id]
      });
    } catch (error) {
      console.error('Failed to update enquiry status:', error);
      throw error;
    }
  }
}

export default DatabaseService;
