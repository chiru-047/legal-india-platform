const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Appointment = require('../models/Appointment');
const Review = require('../models/Review');
const Case = require('../models/Case');

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

const realisticReviews = [
  {
    title: "Exceptional legal counsel",
    description: "The advocate was incredibly knowledgeable and helped me navigate a very complex property dispute. They explained every step of the process in plain English, avoiding unnecessary legal jargon. Highly recommended!",
    overall: 5, comm: 5, prof: 5, trans: 5, val: 4
  },
  {
    title: "Very professional but a bit expensive",
    description: "I received great advice regarding my corporate tax issue. The lawyer was punctual and professional. The only downside is that the consultation fee was a bit on the higher side, but the quality of advice justified it.",
    overall: 4, comm: 4, prof: 5, trans: 5, val: 3
  },
  {
    title: "Helpful and transparent",
    description: "I was very anxious about my family court matter, but the lawyer was empathetic and transparent about the possible outcomes. They didn't make any false promises and kept me grounded.",
    overall: 5, comm: 5, prof: 5, trans: 4, val: 5
  },
  {
    title: "Good experience overall",
    description: "We had a brief consultation regarding a cyber fraud case. The lawyer quickly identified the next steps I needed to take with the police cyber cell. Efficient and to the point.",
    overall: 4, comm: 4, prof: 4, trans: 5, val: 4
  },
  {
    title: "Outstanding commitment",
    description: "I have never seen an advocate so committed to a client's cause. They were always available to answer my calls and texts, even on weekends. A true professional.",
    overall: 5, comm: 5, prof: 5, trans: 5, val: 5
  },
  {
    title: "Solid legal advice",
    description: "The lawyer reviewed my employment contract and pointed out several clauses that were against my interests. I was able to negotiate better terms thanks to their advice.",
    overall: 4, comm: 5, prof: 4, trans: 4, val: 4
  },
  {
    title: "A bit slow to respond",
    description: "The advice was good once I received it, but sometimes it took 2-3 days to get a reply to my emails. Overall decent, but communication could be improved.",
    overall: 3, comm: 2, prof: 4, trans: 3, val: 4
  },
  {
    title: "Highly recommended for startups",
    description: "Helped us draft our initial co-founder agreements and terms of service. Very clear, fast turnaround time, and understood the startup ecosystem well.",
    overall: 5, comm: 5, prof: 5, trans: 5, val: 5
  },
  {
    title: "Satisfactory service",
    description: "Helped me with a simple rent agreement review. Nothing extraordinary but got the job done on time.",
    overall: 4, comm: 4, prof: 4, trans: 4, val: 4
  }
];

const seedAdditionalReviews = async () => {
  await connectDB();

  try {
    const citizens = await User.find({ role: 'citizen' });
    const lawyers = await User.find({ role: 'lawyer', isVerified: true });

    if (citizens.length === 0 || lawyers.length === 0) {
      console.log('No citizens or verified lawyers found. Run seed.js first.');
      process.exit(0);
    }

    console.log(`Found ${lawyers.length} lawyers. Seeding reviews...`);

    let reviewCount = 0;

    for (let i = 0; i < lawyers.length; i++) {
      const lawyer = lawyers[i];
      // Give each lawyer 2 to 4 reviews
      const numReviews = Math.floor(Math.random() * 3) + 2; 

      for (let j = 0; j < numReviews; j++) {
        // Pick a random citizen
        const citizen = citizens[Math.floor(Math.random() * citizens.length)];
        
        // Pick a random review template
        const template = realisticReviews[Math.floor(Math.random() * realisticReviews.length)];

        // Create a dummy case for the appointment
        const dummyCase = await Case.create({
          title: 'General Legal Consultation',
          description: 'Consultation regarding legal queries.',
          caseType: 'Other',
          citizenOwner: citizen._id,
          assignedLawyer: lawyer._id,
          status: 'In Progress'
        });

        // Create a dummy completed appointment to link the review to
        const appointment = await Appointment.create({
          citizenId: citizen._id,
          lawyerId: lawyer._id,
          legalMatterId: dummyCase._id,
          appointmentType: 'Initial Consultation',
          meetingMode: 'Online',
          preferredDate: new Date(Date.now() - Math.random() * 10000000000), // Random past date
          preferredTime: '10:00 AM',
          purpose: 'General legal consultation',
          status: 'Completed',
          confirmedDate: new Date(Date.now() - Math.random() * 10000000000),
          confirmedTime: '10:00 AM',
          summary: 'Consultation completed successfully.'
        });

        // Check if review already exists for this citizen/appointment (just in case)
        const existing = await Review.findOne({ citizenId: citizen._id, appointmentId: appointment._id });
        
        if (!existing) {
          await Review.create({
            citizenId: citizen._id,
            lawyerId: lawyer._id,
            appointmentId: appointment._id,
            overallRating: template.overall,
            communicationRating: template.comm,
            professionalismRating: template.prof,
            transparencyRating: template.trans,
            valueRating: template.val,
            title: template.title,
            description: template.description
          });
          reviewCount++;
        }
      }
    }

    console.log(`Successfully added ${reviewCount} new realistic reviews!`);
    process.exit(0);
  } catch (error) {
    console.error('Error seeding reviews:', error);
    process.exit(1);
  }
};

seedAdditionalReviews();
