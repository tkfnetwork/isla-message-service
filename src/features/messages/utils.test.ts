import {
  formatRowToPatientRecord,
  isValidMessageKey,
  parseAllRows,
  parseDataFromRow,
  parseMessageRows,
  parseRowEntries,
} from './utils';
import { MessageTypeIdentifier } from './types';

describe('parseMessageRows()', () => {
  test.each`
    given                               | data                                | expected
    ${'empty string'}                   | ${''}                               | ${[]}
    ${'whitespace only'}                | ${'\n\r\n   \n'}                    | ${['   ']}
    ${'single segment, no trailing nl'} | ${'MSG|a|b'}                        | ${['MSG|a|b']}
    ${'segments split on \\n'}          | ${'MSG|a\nPRS|b\nDET|c'}            | ${['MSG|a', 'PRS|b', 'DET|c']}
    ${'segments split on \\r\\n'}       | ${'MSG|a\r\nPRS|b\r\nDET|c'}        | ${['MSG|a', 'PRS|b', 'DET|c']}
    ${'mixed line endings'}             | ${'MSG|a\nPRS|b\r\nDET|c'}          | ${['MSG|a', 'PRS|b', 'DET|c']}
    ${'consecutive blank lines'}        | ${'MSG|a\n\n\nPRS|b'}               | ${['MSG|a', 'PRS|b']}
    ${'leading newlines'}               | ${'\n\nMSG|a\nPRS|b'}               | ${['MSG|a', 'PRS|b']}
    ${'trailing newlines'}              | ${'MSG|a\nPRS|b\n\n'}               | ${['MSG|a', 'PRS|b']}
    ${'wrapped MSG continuation'}       | ${'MSG|a|b\n||extra|fields\nPRS|c'} | ${['MSG|a|b||extra|fields', 'PRS|c']}
    ${'unknown leading content kept'}   | ${'XYZ|junk\nMSG|a'}                | ${['XYZ|junk', 'MSG|a']}
    ${'all four segment types'}         | ${'MSG|a\nEVT|b\nPRS|c\nDET|d'}     | ${['MSG|a', 'EVT|b', 'PRS|c', 'DET|d']}
  `('$given', ({ data, expected }) => {
    expect(parseMessageRows(data)).toEqual(expected);
  });
});

describe('formatRowToPatientRecord()', () => {
  test('maps a fully populated row to a patient record', () => {
    expect(
      formatRowToPatientRecord({
        firstName: 'John',
        middleName: 'A',
        lastName: 'Smith',
        dateOfBirth: new Date('1990-05-15T00:00:00.000Z'),
        primaryCondition: 'Common Cold',
        raw: 'MSG|...',
      })
    ).toEqual({
      fullName: { firstName: 'John', middleName: 'A', lastName: 'Smith' },
      dateOfBirth: '1990-05-15',
      primaryCondition: 'Common Cold',
    });
  });

  test('omits dateOfBirth when not provided', () => {
    expect(
      formatRowToPatientRecord({
        firstName: 'John',
        lastName: 'Smith',
        middleName: undefined,
        dateOfBirth: undefined,
        primaryCondition: undefined,
        raw: 'MSG|...',
      })
    ).toMatchObject({ dateOfBirth: undefined });
  });

  test('strips raw from the output', () => {
    const result = formatRowToPatientRecord({
      firstName: undefined,
      lastName: undefined,
      middleName: undefined,
      dateOfBirth: undefined,
      primaryCondition: undefined,
      raw: 'should not appear',
    });

    expect(result).not.toHaveProperty('raw');
  });

  test('preserves undefined name parts in fullName', () => {
    expect(
      formatRowToPatientRecord({
        firstName: 'John',
        lastName: undefined,
        middleName: undefined,
        dateOfBirth: undefined,
        primaryCondition: undefined,
        raw: 'MSG|...',
      }).fullName
    ).toEqual({
      firstName: 'John',
      middleName: undefined,
      lastName: undefined,
    });
  });
});

describe('isValidMessageKey()', () => {
  test.each`
    given         | data       | expected
    ${'MSG key'}  | ${'MSG'}   | ${true}
    ${'EVT key'}  | ${'EVT'}   | ${true}
    ${'PRS key'}  | ${'PRS'}   | ${true}
    ${'DET key'}  | ${'DET'}   | ${true}
    ${'lowercase'}| ${'msg'}   | ${false}
    ${'unknown'}  | ${'XYZ'}   | ${false}
    ${'empty'}    | ${''}      | ${false}
    ${'partial'}  | ${'MS'}    | ${false}
  `('$given', ({ data, expected }) => {
    expect(isValidMessageKey(data)).toBe(expected);
  });
});

describe('parseRowEntries()', () => {
  test.each`
    given                    | data                                  | expected
    ${'empty list'}          | ${[]}                                 | ${[]}
    ${'single valid row'}    | ${['PRS|1|loc|x']}                    | ${[['PRS', ['PRS', '1', 'loc', 'x']]]}
    ${'multiple valid rows'} | ${['MSG|a', 'DET|b']}                 | ${[['MSG', ['MSG', 'a']], ['DET', ['DET', 'b']]]}
    ${'unknown key dropped'} | ${['XYZ|junk', 'MSG|a']}              | ${[['MSG', ['MSG', 'a']]]}
    ${'empty string row'}    | ${['', 'MSG|a']}                      | ${[['MSG', ['MSG', 'a']]]}
    ${'row without pipe'}    | ${['MSG', 'PRS|x']}                   | ${[['MSG', ['MSG']], ['PRS', ['PRS', 'x']]]}
  `('$given', ({ data, expected }) => {
    expect(parseRowEntries(data)).toEqual(expected);
  });
});

describe('parseDataFromRow()', () => {
  test('maps PRS positions to their named fields', () => {
    expect(
      parseDataFromRow(MessageTypeIdentifier.PRS, [
        'PRS',
        '1',
        '9876543210',
        '',
        'Smith^John^A',
        '',
        '',
        'M',
        '19800101',
      ])
    ).toEqual({
      key: 'PRS',
      index: '1',
      location: '9876543210',
      unknown_i_2: '',
      fullName: 'Smith^John^A',
      unknown_i_4: '',
      unknown_i_5: '',
      gender: 'M',
      dateOfBirth: '19800101',
    });
  });

  test('maps DET positions to their named fields', () => {
    expect(
      parseDataFromRow(MessageTypeIdentifier.DET, [
        'DET',
        '1',
        'I',
        '^^MainDept^101',
        'Common Cold',
      ])
    ).toEqual({
      key: 'DET',
      index: '1',
      unknown_i_2: 'I',
      location: '^^MainDept^101',
      primaryCondition: 'Common Cold',
    });
  });

  test('fills missing trailing positions with undefined', () => {
    expect(parseDataFromRow(MessageTypeIdentifier.PRS, ['PRS', '1'])).toEqual({
      key: 'PRS',
      index: '1',
      location: undefined,
      unknown_i_2: undefined,
      fullName: undefined,
      unknown_i_4: undefined,
      unknown_i_5: undefined,
      gender: undefined,
      dateOfBirth: undefined,
    });
  });

  test('returns all-undefined record when data is omitted', () => {
    const result = parseDataFromRow(MessageTypeIdentifier.PRS);

    expect(Object.values(result).every((value) => value === undefined)).toBe(
      true
    );
  });

  test('returns empty record for unmapped segment type', () => {
    expect(parseDataFromRow(MessageTypeIdentifier.EVT, ['EVT', 'a'])).toEqual(
      {}
    );
  });
});

describe('parseAllRows()', () => {
  test('parses a full HL7 message into a record per segment', () => {
    const message = [
      'MSG|^~\\&|Sender|Loc|Receiver|Loc|20230502112233',
      'EVT|TYPE|20230502112233',
      'PRS|1|9876543210|^^^Loc^ID|Smith^John^A|||M|19800101',
      'DET|1|I|^^MainDept^101|Common Cold',
    ].join('\n');

    expect(parseAllRows(message)).toEqual({
      MSG: {},
      EVT: {},
      PRS: {
        key: 'PRS',
        index: '1',
        location: '9876543210',
        unknown_i_2: '^^^Loc^ID',
        fullName: 'Smith^John^A',
        unknown_i_4: '',
        unknown_i_5: '',
        gender: 'M',
        dateOfBirth: '19800101',
      },
      DET: {
        key: 'DET',
        index: '1',
        unknown_i_2: 'I',
        location: '^^MainDept^101',
        primaryCondition: 'Common Cold',
      },
    });
  });

  test('omits segment types not present in the message', () => {
    const result = parseAllRows('PRS|1|loc|x|Smith^John');

    expect(Object.keys(result)).toEqual(['PRS']);
  });

  test('returns empty object for a message with no recognised segments', () => {
    expect(parseAllRows('XYZ|junk\nABC|other')).toEqual({});
  });
});
