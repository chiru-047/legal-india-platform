const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User');
const Case = require('../models/Case');
const Message = require('../models/Message');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });

const dbConnect = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Connection failed:', error);
    process.exit(1);
  }
};

const sampleConversations = [
  {
    title: 'Intellectual Property - Trademark Infringement',
    type: 'Corporate',
    description: 'A competitor is using a logo suspiciously similar to our registered trademark.',
    messages: [
      { sender: 'citizen', content: 'Good morning Advocate. I run a small cloud-kitchen business under the registered trademark "BiteRight". Recently, a new competitor launched under "RightBite" with a nearly identical logo color scheme.' },
      { sender: 'lawyer', content: 'Good morning. This appears to be a clear case of "passing off" and trademark infringement. Do you have your trademark registration certificate (Form TM-G) handy?' },
      { sender: 'citizen', content: 'Yes, I received my final registration certificate last year. It is registered under Class 43.' },
      { sender: 'lawyer', content: 'Excellent. Have they registered their trademark, or are they just using it informally?' },
      { sender: 'citizen', content: 'I checked the IP India portal, and it seems their application is currently under "Objected" status.' },
      { sender: 'lawyer', content: 'That is great news for us. We need to immediately file a "Notice of Opposition" against their application, and simultaneously send them a Cease and Desist notice.' },
      { sender: 'citizen', content: 'Will that stop them from operating?' },
      { sender: 'lawyer', content: 'The Cease and Desist is a warning. If they ignore it, we will file a commercial suit seeking an ex-parte interim injunction to legally force them to stop using the name and logo while the case is pending.' },
      { sender: 'citizen', content: 'Okay, I am uploading my TM certificate and screenshots of their Swiggy/Zomato listings right now.' },
      { sender: 'lawyer', content: 'Received. I will draft the Cease and Desist notice. We will demand they take down all infringing material within 7 days.' }
    ]
  },
  {
    title: 'Medical Negligence - Wrong Prescription',
    type: 'Medical Malpractice',
    description: 'Doctor prescribed a medication I am allergic to, leading to hospitalization.',
    messages: [
      { sender: 'citizen', content: 'Hello. I need help regarding a severe case of medical negligence. A dermatologist prescribed me a sulfa-based drug, even though my intake form clearly stated my sulfa allergy.' },
      { sender: 'lawyer', content: 'I am so sorry to hear that. This is a serious breach of the standard of care. Did you suffer a severe reaction?' },
      { sender: 'citizen', content: 'Yes, I went into anaphylactic shock and had to spend three days in the ICU. My hospital bills exceeded Rs. 2 Lakhs.' },
      { sender: 'lawyer', content: 'This gives us strong grounds for a medical negligence claim. We can approach the State Consumer Disputes Redressal Commission for compensation.' },
      { sender: 'citizen', content: 'What evidence do we need to prove it was his fault?' },
      { sender: 'lawyer', content: 'We need three things: 1. Your intake form showing the declared allergy. 2. His prescription pad showing the sulfa drug. 3. Your ICU discharge summary proving the cause of hospitalization.' },
      { sender: 'citizen', content: 'I have the prescription and the ICU summary. I don\'t have a copy of the intake form though, the clinic has it.' },
      { sender: 'lawyer', content: 'That\'s fine. I will send a legal notice to the clinic demanding your complete medical records under the Clinical Establishments Act. They are legally bound to provide it within 72 hours.' },
      { sender: 'citizen', content: 'Thank you. I have uploaded the prescription and discharge summary to the portal.' },
      { sender: 'lawyer', content: 'I am reviewing them now. Once we get the intake form, we will file a claim for the medical bills plus damages for mental agony.' }
    ]
  },
  {
    title: 'Tenant Eviction - Commercial Property',
    type: 'Property Law',
    description: 'Commercial tenant has not paid rent for 5 months and refuses to vacate.',
    messages: [
      { sender: 'citizen', content: 'Sir, I own a commercial shop. My tenant has stopped paying rent since February and is refusing to vacate. He keeps locking the shop and disappearing.' },
      { sender: 'lawyer', content: 'This falls under the Rent Control Act or the Transfer of Property Act, depending on your lease agreement. Is your lease agreement registered?' },
      { sender: 'citizen', content: 'Yes, it is a registered 3-year leave and license agreement. The lock-in period is over.' },
      { sender: 'lawyer', content: 'Since it is registered, the process is much faster. Does the agreement have a clause for eviction upon non-payment of rent for a specific duration?' },
      { sender: 'citizen', content: 'Yes, it says if rent is delayed by more than 2 months, the agreement stands terminated.' },
      { sender: 'lawyer', content: 'Perfect. Under Section 24 of the Maharashtra Rent Control Act (or equivalent state law), we can initiate expedited eviction proceedings through the Competent Authority rather than civil court.' },
      { sender: 'citizen', content: 'That sounds fast. How long does the Competent Authority take?' },
      { sender: 'lawyer', content: 'Usually 3 to 6 months. Best part is, if he overstays after termination, he is legally liable to pay double the rent as mesne profits.' },
      { sender: 'citizen', content: 'Wow, I didn\'t know that. I will upload the registered agreement and bank statements showing the missed payments.' },
      { sender: 'lawyer', content: 'Please do. I will draft a formal termination notice giving him 15 days to vacate and clear dues, after which we will file the eviction petition.' }
    ]
  },
  {
    title: 'Startup Compliance - SaaS Agreement',
    type: 'Corporate',
    description: 'Need a customized Terms of Service and Privacy Policy for a SaaS startup.',
    messages: [
      { sender: 'citizen', content: 'Hi, I am launching a B2B SaaS platform next month. I need a robust Terms of Service (ToS) and Privacy Policy that protects us from liability.' },
      { sender: 'lawyer', content: 'Hello! Congratulations on the launch. Yes, B2B SaaS requires very specific liability limitations, especially regarding data loss and service downtime (SLAs).' },
      { sender: 'citizen', content: 'Exactly. If our servers go down, we don\'t want enterprise clients suing us for their lost revenue.' },
      { sender: 'lawyer', content: 'We will include a strict "Limitation of Liability" clause capping damages to the amount they paid you in the last 12 months. We will also add a "Force Majeure" clause for server outages beyond your control.' },
      { sender: 'citizen', content: 'What about the Privacy Policy? We use AWS in Mumbai and process some user emails.' },
      { sender: 'lawyer', content: 'We need to ensure compliance with the new Digital Personal Data Protection (DPDP) Act, 2023. This requires clear consent architecture and a data breach notification protocol.' },
      { sender: 'citizen', content: 'I have uploaded a document explaining our data flow and the third-party APIs we use (Stripe, SendGrid).' },
      { sender: 'lawyer', content: 'This is very helpful. I will draft the ToS, Privacy Policy, and a separate Data Processing Agreement (DPA) for your enterprise clients. I will have the first drafts ready in 48 hours.' },
      { sender: 'citizen', content: 'Sounds great. Let\'s also add a clause regarding auto-renewal of subscriptions.' },
      { sender: 'lawyer', content: 'Noted. I will structure the auto-renewal clause strictly as per the latest RBI guidelines on recurring e-mandates to ensure you don\'t face payment gateway issues.' }
    ]
  },
  {
    title: 'Motor Accident Claim - Third Party',
    type: 'Motor Vehicles Act',
    description: 'My parked car was hit by a speeding truck. Seeking third-party compensation.',
    messages: [
      { sender: 'citizen', content: 'Advocate, a speeding delivery truck rammed into my parked car last night. The car is completely totaled. The driver was caught by the police.' },
      { sender: 'lawyer', content: 'That is unfortunate but good that the driver was caught. Have the police registered an FIR?' },
      { sender: 'citizen', content: 'Yes, an FIR was registered under Section 279. I have the copy.' },
      { sender: 'lawyer', content: 'Excellent. We have two options: claim your own insurance (Own Damage) and lose the No Claim Bonus, or file a Third-Party claim against the truck\'s insurance in the Motor Accident Claims Tribunal (MACT).' },
      { sender: 'citizen', content: 'My insurance IDV is much lower than the actual market value of the car. I want to file a Third-Party claim to recover the full loss.' },
      { sender: 'lawyer', content: 'A MACT claim is the right approach for full recovery. We will need the FIR, the Panchnama (spot inspection report by police), and the truck\'s insurance details.' },
      { sender: 'citizen', content: 'I have the FIR and the truck owner\'s details. I will get the Panchnama tomorrow.' },
      { sender: 'lawyer', content: 'Upload whatever you have. Also, get a formal "Total Loss" estimation certificate from the authorized service center.' },
      { sender: 'citizen', content: 'Understood. Will the truck company try to settle out of court?' },
      { sender: 'lawyer', content: 'Often, once we file the MACT petition, the insurance company proposes a settlement in the Lok Adalat to avoid lengthy litigation. We will negotiate for the maximum market value.' }
    ]
  }
];

const seedChats = async () => {
  await dbConnect();
  try {
    // 1. Get a citizen
    const citizen = await User.findOne({ role: 'citizen' });
    if (!citizen) {
      console.log('No citizen found in DB. Please run normal seed first.');
      process.exit(1);
    }

    // 2. Get 5 lawyers
    const lawyers = await User.find({ role: 'lawyer' }).limit(5);
    if (lawyers.length < 5) {
      console.log(`Only found ${lawyers.length} lawyers. Proceeding anyway...`);
    }

    console.log(`Creating chats for citizen: ${citizen.fullName}`);

    let count = 0;
    for (let i = 0; i < lawyers.length; i++) {
      if (i >= sampleConversations.length) break;
      
      const lawyer = lawyers[i];
      const conversationData = sampleConversations[i];

      // 3. Create a Case
      const newCase = new Case({
        title: conversationData.title,
        description: conversationData.description,
        caseType: conversationData.type,
        status: 'Under Review',
        priority: 'MEDIUM',
        citizenOwner: citizen._id,
        assignedLawyer: lawyer._id
      });
      await newCase.save();
      console.log(`Created case: ${newCase.title} with Lawyer: ${lawyer.fullName}`);

      // 4. Create Messages
      // We need to space them out in time so they look realistic
      let messageTime = new Date();
      messageTime.setDate(messageTime.getDate() - 5); // Start 5 days ago

      for (const msg of conversationData.messages) {
        const senderId = msg.sender === 'citizen' ? citizen._id : lawyer._id;
        const receiverId = msg.sender === 'citizen' ? lawyer._id : citizen._id;

        // Add 1-4 hours to each message
        messageTime = new Date(messageTime.getTime() + (Math.random() * 3 + 1) * 60 * 60 * 1000);

        const newMessage = new Message({
          caseId: newCase._id,
          sender: senderId,
          receiver: receiverId,
          content: msg.content,
          isRead: true,
          createdAt: messageTime,
          updatedAt: messageTime
        });
        await newMessage.save();
      }
      count++;
    }

    console.log(`Successfully seeded ${count} long sample chats!`);
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedChats();
