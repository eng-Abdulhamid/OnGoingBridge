import stepOne from '../assets/images/what-hani-does/step1.avif';
import stepTwo from '../assets/images/what-hani-does/step2.avif';
import stepThree from '../assets/images/what-hani-does/step3.avif';
import stepFour from '../assets/images/what-hani-does/step4.avif';

export const workStepsSection = {
  id: 'work-together',
  title: 'Building Your Freelance Business',
} as const;

export const workSteps = [
  {
    id: 'enhance-your-profile',
    title: 'Your CV and Professional Profile',
    image: stepOne,
    alt: 'A laptop and a stack of documents on a desk',
    paragraphs: [
      'I write a CV that presents your qualifications, experience and areas of expertise to potential clients.',
      'As you gain experience, I update your profile with new achievements and relevant work.',
    ],
  },
  {
    id: 'smart-marketing',
    title: 'Strategic Marketing',
    image: stepTwo,
    alt: 'A blue Email key on a keyboard',
    paragraphs: [
      'I find businesses worldwide that need your skills, introduce your services and continue looking for suitable projects.',
    ],
  },
  {
    id: 'personal-guidance',
    title: 'Guidance from Enquiry to Payment',
    image: stepThree,
    alt: 'A signpost with signs for help, support, advice and guidance',
    paragraphs: [
      'I help you assess prospective clients, communicate with project managers and negotiate rates.',
      'I can also help with bids, project terms, delivery, invoicing and payment follow-up.',
    ],
  },
  {
    id: 'income-and-growth',
    title: 'Direct Payment and Independence',
    image: stepFour,
    alt: 'An illustration of a calculator and a roll of banknotes',
    paymentSplit: { hamid: 30, freelancer: 70 },
    paragraphs: [
      'You complete the agreed work and receive payment directly from the client.',
      'I help you build a wider client base and develop the skills to grow your freelance business independently.',
    ],
  },
].map((step, index) => ({ ...step, number: index + 1 }));
