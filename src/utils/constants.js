export const QUESTIONS = {
  demographics: [
    {
      id: 'age_range',
      text: 'What is your age range?',
      type: 'select',
      options: ['18-24', '25-34', '35-44', '45+'],
      required: true
    },
    {
      id: 'gender',
      text: 'I identify as:',
      type: 'radio',
      options: ['Male', 'Female', 'Prefer not to say'],
      required: true
    },
    {
      id: 'location',
      text: 'Where are you located?',
      type: 'select',
      options: ['Kenya (urban area)', 'Kenya (rural area)', 'Outside Kenya'],
      required: true
    },
    {
      id: 'education',
      text: 'What is your highest level of education completed?',
      type: 'select',
      options: ['Secondary school or less', 'College/diploma', 'University (Bachelor\'s degree)', 'Postgraduate (Master\'s, PhD)'],
      required: true
    },
    {
      id: 'ideology',
      text: 'Which best describes your views on social and political issues?',
      type: 'select',
      options: ['Traditional / Conservative', 'Mixed / Moderate', 'Progressive / Liberal', 'Prefer not to say'],
      required: true
    }
  ],
  attitudes: [
    {
      id: 'q6',
      text: 'Society is currently re-evaluating the role of men in a necessary way.',
      type: 'likert',
      required: true
    },
    {
      id: 'q7',
      text: 'Social media has made people more critical of traditional gender roles.',
      type: 'likert',
      required: true
    },
    {
      id: 'q8',
      text: 'Public criticism of men is often justified by historical or structural factors.',
      type: 'likert',
      required: true
    },
    {
      id: 'q9',
      text: 'In Kenya today, it is socially safer to publicly criticize men than women.',
      type: 'likert',
      required: true
    },
    {
      id: 'q10',
      text: 'Men in Kenya are struggling to adapt to changing expectations of masculinity.',
      type: 'likert',
      required: true
    },
    {
      id: 'q11',
      text: 'When people criticize men, they usually mean specific behaviors, not men as a group.',
      type: 'likert',
      required: true
    },
    {
      id: 'q12',
      text: 'Online discussions about gender issues are becoming more polarized and less productive.',
      type: 'likert',
      required: true
    }
  ],
  scenarios: [
    {
      id: 'q13',
      text: 'How often do you encounter negative discussions about men online (social media, news, forums)?',
      type: 'select',
      options: ['Rarely or never', 'Occasionally (once a month)', 'Often (once a week)', 'Very often (multiple times per week)', 'Daily'],
      required: true
    },
    {
      id: 'q14',
      text: 'Imagine a public figure says "Men need to do better" without further explanation. How would you typically interpret this statement?',
      type: 'radio',
      options: ['Fair criticism addressing real issues', 'Vague but probably acceptable', 'Unhelpful generalization', 'Unfair and inappropriate'],
      required: true
    },
    {
      id: 'q15',
      text: 'Which factor do you think contributes MOST to tension between men and women in Kenya today?',
      type: 'radio',
      options: [
        'Economic stress and competition for resources',
        'Influence of Western media and values',
        'Lack of communication and mutual understanding',
        'Past injustices and power imbalances',
        'Political movements and social media activism',
        'Changing expectations without clear guidance'
      ],
      required: true
    },
    {
      id: 'q16_repeat',
      text: 'Have you completed this survey before?',
      type: 'radio',
      options: ['Yes', 'No', 'Not sure'],
      required: true
    }
  ]
};
