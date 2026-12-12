---
title: "Adding Online Booking to a Cheltenham Business Website"
published: "2026-10-05"
updated: "2026-12-12"
description: "Plan online booking for your Cheltenham business: availability, deposits, cancellations and staff workflows, with a practical checklist before you build."
slug: "website-booking-system"
audience: "Cheltenham businesses considering appointments, classes or reservations on their website."
category: "functionality"
topic: "Online booking"
label: "Plan online booking"
service: "websites"
related: "web-app-developer-cheltenham,mobile-friendly-website,ecommerce-website-planning"
order: "25"
---

# Adding Online Booking to a Cheltenham Business Website

Decide what a visitor receives when they choose a slot. Three common arrangements need different wording and different rules for the diary.

- A **request** sends the preferred time to staff. The customer receives confirmation once someone accepts it.
- A **confirmed reservation** takes the place out of the available diary and tells the customer what they have booked.
- A **payment hold** keeps a place available to that customer for a stated period while they pay. The system must release it or confirm it when the hold ends.

Work through the arrangement you use with the people who answer the phone and manage the diary. They need to see the same availability as the customer.

## Write down one complete booking

Describe an ordinary booking from the customer's first visit to the completed appointment. Include the information they need before choosing a slot and the work staff do afterwards.

Answer the operational questions before choosing a tool:

- Is the booking for a person, room, resource or group place?
- Which appointments have different lengths?
- Is preparation or travel time needed between slots?
- Can staff accept bookings by phone as well as online?
- Who can change availability, prices and cancellation settings?
- What confirms the reservation to the customer?

Imagine a salon where one stylist has 30 minutes free and a colour appointment takes two hours. What should a client see if they choose that stylist first? The [salon website guide](../salon-websites-cheltenham/) looks at how to help clients choose a treatment and book the right slot.

## Choose between a request and a confirmed reservation

A request form may be enough when every job needs discussion. It should say that the time is requested and explain how confirmation happens. Presenting a request as a confirmed appointment creates avoidable uncertainty.

Instant booking is useful when availability and the service can be defined reliably. It needs a clear source of truth for capacity. If staff also use a paper diary, decide how changes will be kept consistent.

An existing booking platform may meet the need with configuration and a website integration. Custom development becomes more relevant when unusual rules or connections are central to the business. The [web app planning guide](../web-app-developer-cheltenham/) explains how to scope those differences.

## Plan deposits and payment outcomes

Decide when a slot becomes reserved, how long any temporary hold lasts, and what happens when payment fails or takes longer than expected. Separate the booking record from the email announcing it; an email delay should not leave staff guessing whether a place exists.

If a custom integration uses Stripe Checkout, the provider explains why a customer returning to a success page is insufficient confirmation on its own. Server notifications are needed for reliable automated fulfilment, with handling that avoids fulfilling the same payment twice. [Stripe's fulfilment guidance](https://docs.stripe.com/checkout/fulfillment?payment-ui=stripe-hosted).

You do not need to implement those details yourself. You do need a developer or provider that can explain how the chosen system handles them, including how staff identify and resolve an exception.

## Include the awkward but ordinary changes

Before launch, try rescheduling, cancelling, changing a staff member's availability and closing a day that was previously open. Discuss how existing bookings should be treated when a service changes.

Think about what the customer sees after each action. They should be able to distinguish a confirmed change from a request awaiting review. Instructions should explain where to ask for help without requiring them to start the entire process again.

Collect only information needed at that stage. Long forms can be particularly awkward on phones, so test the complete external booking journey as well as your own page. Our [mobile website guide](../mobile-friendly-website/) provides a useful sequence.

## Example: a workshop with limited equipment

Imagine a Cheltenham craft tutor running a class with six workstations. This is a hypothetical example.

The booking rules include the number of available workstations, the tutor's availability and time to prepare between sessions. Selling six places is straightforward until someone requests a transfer to another date or two customers attempt to take the last place.

A sensible acceptance test would cover those situations and verify the staff view, customer confirmation and available capacity. The project can begin with a standard booking tool if it supports the rules; a custom platform should earn its place through a specific unmet need.

## Budget for running the service

Compare subscription costs, payment fees, support arrangements and the effort needed to maintain the setup. Check how bookings and customer records can be exported if you later change provider. Decide who will own the account and receive renewal or service notices.

Make a short launch checklist covering a normal booking, an unavailable slot, a cancellation, a payment exception where relevant, and a staff correction. Use test facilities where available and avoid creating unintended real bookings.

For help [adding booking to a business website](../../services/web-design-cheltenham/), [tell James what people book today](../../#contact), who manages the diary and when a place is confirmed.
