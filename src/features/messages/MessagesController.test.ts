// import { format } from 'date-fns';
// import { StatusCodes } from 'http-status-codes';
// import request from 'supertest';

// import { start } from '../../app';

describe('GET /asteroids', () => {
  // it('returns correct response', async () => {
  //   const mockData = neoObjectBaseFactory.buildList(3);
  //   const neoFeedMock = {
  //     near_earth_objects: {
  //       [format(new Date(), 'yyyy-MM-dd')]: mockData,
  //     },
  //     element_count: mockData.length,
  //   };
  //   const res = await request(await start(false))
  //     .post('/asteroids')
  //     .expect(StatusCodes.OK);
  //   expect(JSON.parse(res.text)).toEqual({
  //     data: Object.fromEntries(
  //       Object.entries(neoFeedMock.near_earth_objects).map(([date, items]) => [
  //         date,
  //         items.map(({ links: _, ...item }) => item),
  //       ])
  //     ),
  //     total: neoFeedMock.element_count,
  //   });
  // });
});
