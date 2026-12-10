import stepOne from '../assets/images/what-hani-does/step1.avif';
import stepTwo from '../assets/images/what-hani-does/step2.avif';
import stepThree from '../assets/images/what-hani-does/step3.avif';
import stepFour from '../assets/images/what-hani-does/step4.avif';

export const workStepsSection = {
  id: 'work-together',
  title: 'Building Your Translation Business',
} as const;

export const workSteps = [
  {
    id: 'enhance-your-profile',
    title: 'Your CV and Translator Profile',
    image: stepOne,
    alt: 'A laptop and a stack of documents on a desk',
    paragraphs: [
      'I write a CV that shows translation companies your qualifications, experience and areas of expertise.',
      'As you gain experience, I update your profile with new achievements and relevant work.',
    ],
  },
  {
    id: 'smart-marketing',
    title: 'Strategic Marketing',
    image: stepTwo,
    alt: 'A blue Email key on a keyboard',
    paragraphs: [
      'I identify international translation companies that match your expertise, introduce your services to potential clients and continue looking for suitable opportunities.',
    ],
  },
  {
    id: 'personal-guidance',
    title: 'Guidance from Enquiry to Payment',
    image: stepThree,
    alt: 'A signpost with signs for help, support, advice and guidance',
    paragraphs: [
      'I guide you in communicating with project managers, evaluating companies, negotiating rates and building lasting client relationships.',
      'This guidance covers each stage of a project, from bidding and agreeing terms to delivery, invoicing and payment collection.',
    ],
  },
  {
    id: 'income-and-growth',
    title: 'Direct Payment and Independence',
    image: stepFour,
    alt: 'An illustration of a calculator and a roll of banknotes',
    paymentSplit: { hamid: 30, freelancer: 70 },
    paragraphs: [
      'You complete the translation work and receive payment directly from the company.',
      'I help you build a wider client base and develop the skills to run your own translation business.',
    ],
  },
].map((step, index) => ({ ...step, number: index + 1 }));
