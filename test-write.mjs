import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';

// Force load .env.local
dotenv.config({ path: './.env.local' });

const uri = process.env.MONGODB_URI;

console.log('--- DB WRITE TEST ---');
console.log('URI:', uri ? (uri.substring(0, 30) + '...') : 'MISSING');

if (!uri) {
    console.error('❌ MONGODB_URI not found in .env.local');
    process.exit(1);
}

const AppointmentSchema = new mongoose.Schema({
    patientId: String,
    patientName: String,
    doctor: String,
    date: String,
    time: String,
    status: String
});

const Appointment = mongoose.models.TestAppointment || mongoose.model('TestAppointment', AppointmentSchema, 'appointments');

async function test() {
    try {
        console.log('⏳ Connecting...');
        await mongoose.connect(uri);
        console.log('✅ Connected to:', mongoose.connection.name);

        const testData = {
            patientId: "TEST-001",
            patientName: "Diagnostic Test",
            doctor: "AI Tester",
            date: "2026-04-11",
            time: "10:00",
            status: "Pending"
        };

        console.log('⏳ Attempting to WRITE to "appointments" collection...');
        const newDoc = await Appointment.create(testData);
        console.log('✅ Successfully WROTE document with ID:', newDoc._id);

        console.log('⏳ Attempting to READ back...');
        const found = await Appointment.findById(newDoc._id);
        console.log('✅ Successfully READ document:', found.patientName);

        // CLEANUP
        // await Appointment.deleteOne({ _id: newDoc._id });
        // console.log('✅ Deleted test document.');

    } catch (err) {
        console.error('❌ ERROR:', err.message);
        if (err.codeName) console.error('Error Code:', err.codeName);
    } finally {
        await mongoose.disconnect();
        console.log('--- TEST FINISHED ---');
    }
}

test();
