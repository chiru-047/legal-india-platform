const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected: ' + conn.connection.host);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const seedLawyers = async () => {
  try {
    await connectDB();
    const password = 'password123';
    
    // Check if we already added these lawyers to avoid duplicates
    const checkUser = await User.findOne({ email: 'arun.criminal@example.com' });
    if (checkUser) {
        console.log('Lawyers already added. Run node seed.js if you want to reset everything.');
        process.exit(0);
    }

    console.log('Injecting diverse sample lawyers...');

    const newLawyers = [
      {
        fullName: 'Adv. Arun Desai',
        email: 'arun.criminal@example.com',
        password,
        role: 'lawyer',
        isVerified: true,
        isProfileComplete: true,
        barCouncilNumber: 'KAR/9876/2008',
        practiceAreas: ['Criminal Law', 'Cyber Law', 'Other'],
        yearsOfExperience: 16,
        city: 'Bengaluru',
        state: 'Karnataka',
        verificationStatus: 'Approved',
        consultationFee: 3000,
        rating: 4.9,
        reviewsCount: 34,
        biography: 'Adv. Arun Desai is one of the leading criminal defense attorneys in South India. Known for handling high-profile cyber crime and white-collar fraud cases, he has a track record of securing acquittals in complex cases.',
        education: 'LL.B, Symbiosis Law School, Pune\nMaster in Criminal Justice, King\'s College London',
        officeAddress: 'Desai Chambers, MG Road, Bengaluru',
        availabilityStatus: true
      },
      {
        fullName: 'Adv. Meera Nair',
        email: 'meera.family@example.com',
        password,
        role: 'lawyer',
        isVerified: true,
        isProfileComplete: true,
        barCouncilNumber: 'KER/4432/2012',
        practiceAreas: ['Family Law', 'Other'],
        yearsOfExperience: 12,
        city: 'Kochi',
        state: 'Kerala',
        verificationStatus: 'Approved',
        consultationFee: 1500,
        rating: 4.7,
        reviewsCount: 28,
        biography: 'Adv. Meera Nair is a highly empathetic and strategic family lawyer. She focuses primarily on mediation and out-of-court settlements for divorce, while fiercely litigating contested child custody matters.',
        education: 'B.A. LL.B, NUALS Kochi',
        officeAddress: 'Nair Legal, Marine Drive, Kochi',
        availabilityStatus: true
      },
      {
        fullName: 'Adv. Rajesh Kumar',
        email: 'rajesh.ip@example.com',
        password,
        role: 'lawyer',
        isVerified: true,
        isProfileComplete: true,
        barCouncilNumber: 'DEL/1122/2015',
        practiceAreas: ['Corporate Law', 'Other'],
        yearsOfExperience: 9,
        city: 'New Delhi',
        state: 'Delhi',
        verificationStatus: 'Approved',
        consultationFee: 5000,
        rating: 4.6,
        reviewsCount: 15,
        biography: 'Specializing in trademark, patent, and copyright law, Adv. Rajesh Kumar helps tech startups and content creators protect their intellectual assets globally.',
        education: 'LL.B, Delhi University\nDiploma in IPR, WIPO',
        officeAddress: 'IP Innovate Law, Connaught Place, New Delhi',
        availabilityStatus: true
      },
      {
        fullName: 'Adv. Sunita Rao',
        email: 'sunita.tax@example.com',
        password,
        role: 'lawyer',
        isVerified: true,
        isProfileComplete: true,
        barCouncilNumber: 'TEL/8899/2000',
        practiceAreas: ['Tax Law', 'Corporate Law', 'Other'],
        yearsOfExperience: 24,
        city: 'Hyderabad',
        state: 'Telangana',
        verificationStatus: 'Approved',
        consultationFee: 4500,
        rating: 4.9,
        reviewsCount: 52,
        biography: 'A former ITAT advisor, Adv. Sunita Rao provides top-tier tax dispute resolution for high-net-worth individuals and multinational corporations in India.',
        education: 'B.Com, LL.B, Osmania University',
        officeAddress: 'Rao Tax Consultants, Banjara Hills, Hyderabad',
        availabilityStatus: true
      },
      {
        fullName: 'Adv. Rohan Mehta',
        email: 'rohan.immigration@example.com',
        password,
        role: 'lawyer',
        isVerified: true,
        isProfileComplete: true,
        barCouncilNumber: 'MAH/5544/2018',
        practiceAreas: ['Civil Law', 'Other'],
        yearsOfExperience: 6,
        city: 'Mumbai',
        state: 'Maharashtra',
        verificationStatus: 'Approved',
        consultationFee: 2000,
        rating: 4.5,
        reviewsCount: 11,
        biography: 'Adv. Rohan Mehta assists clients with complex immigration challenges, visa refusals, and NRI property disputes in Maharashtra.',
        education: 'LL.B, GLC Mumbai',
        officeAddress: 'Mehta Legal, Andheri West, Mumbai',
        availabilityStatus: true
      },
      {
        fullName: 'Adv. Anand Verma',
        email: 'anand.employment@example.com',
        password,
        role: 'lawyer',
        isVerified: true,
        isProfileComplete: true,
        barCouncilNumber: 'UP/3321/2011',
        practiceAreas: ['Labour Law', 'Civil Law'],
        yearsOfExperience: 13,
        city: 'Noida',
        state: 'Uttar Pradesh',
        verificationStatus: 'Approved',
        consultationFee: 1800,
        rating: 4.8,
        reviewsCount: 22,
        biography: 'Advocate Verma handles wrongful termination, POSH compliance, and labor disputes for both employees and corporations in the NCR region.',
        education: 'LL.B, Lucknow University',
        officeAddress: 'Verma Chambers, Sector 62, Noida',
        availabilityStatus: true
      },
      {
        fullName: 'Adv. Kavya Reddy',
        email: 'kavya.property@example.com',
        password,
        role: 'lawyer',
        isVerified: true,
        isProfileComplete: true,
        barCouncilNumber: 'AP/1299/2009',
        practiceAreas: ['Property Law', 'Other'],
        yearsOfExperience: 15,
        city: 'Visakhapatnam',
        state: 'Andhra Pradesh',
        verificationStatus: 'Approved',
        consultationFee: 2200,
        rating: 4.4,
        reviewsCount: 19,
        biography: 'An expert in real estate titles and property division, Adv. Kavya Reddy is the go-to lawyer for land disputes in coastal Andhra Pradesh.',
        education: 'LL.B, Andhra University',
        officeAddress: 'Reddy Associates, MVP Colony, Visakhapatnam',
        availabilityStatus: true
      },
      {
        fullName: 'Adv. Tariq Ali',
        email: 'tariq.humanrights@example.com',
        password,
        role: 'lawyer',
        isVerified: true,
        isProfileComplete: true,
        barCouncilNumber: 'WB/9090/2016',
        practiceAreas: ['Constitutional Law', 'Criminal Law', 'Other'],
        yearsOfExperience: 8,
        city: 'Kolkata',
        state: 'West Bengal',
        verificationStatus: 'Approved',
        consultationFee: 1000,
        rating: 4.7,
        reviewsCount: 45,
        biography: 'Adv. Tariq Ali is a pro-bono activist and constitutional lawyer dedicated to defending marginalized communities and upholding fundamental rights at the Calcutta High Court.',
        education: 'B.A. LL.B, WBNUJS Kolkata',
        officeAddress: 'Ali Rights Forum, Park Street, Kolkata',
        availabilityStatus: true
      }
    ];

    for (const lawyer of newLawyers) {
      await User.create(lawyer);
    }

    console.log(`✅ Successfully added ${newLawyers.length} new diverse lawyers to the directory.`);
    process.exit(0);
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

seedLawyers();
